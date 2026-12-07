import { useQuery } from "@tanstack/react-query";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { Keyboard, Platform } from "react-native";
import { QUERY } from "../constants/query";
import { getLanguage } from "../data/languages";
import { fetchTranslation, transcribeAudioFile } from "../services/request";
import {
  startVoiceListening,
  type VoiceListenerHandle,
} from "../services/speechRecognition";
import { speakTranslation, stopSpeaking } from "../services/translate";

type TranslatorState = {
  sourceCode: string;
  targetCode: string;
  inputText: string;
  submittedText: string;
  pickerTarget: "source" | "target" | null;
  isListening: boolean;
  isTranscribing: boolean;
  liveTranscript: string;
  micNotice: string | null;
  isSpeaking: boolean;
  copied: boolean;
};

export function useTranslator(enabled: boolean) {
  const [state, setState] = useState<TranslatorState>({
    sourceCode: "en",
    targetCode: "hi",
    inputText: "",
    submittedText: "",
    pickerTarget: null,
    isListening: false,
    isTranscribing: false,
    liveTranscript: "",
    micNotice: null,
    isSpeaking: false,
    copied: false,
  });

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listenerRef = useRef<VoiceListenerHandle | null>(null);
  const latestTranscriptRef = useRef("");

  useEffect(() => {
    return () => {
      stopSpeaking();
      listenerRef.current?.stop();
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const source = getLanguage(state.sourceCode);
  const target = getLanguage(state.targetCode);
  const canTranslate = state.inputText.trim().length > 0;
  const hasSubmitted = state.submittedText.trim().length > 0;
  const isNativeListening = Platform.OS !== "web" && recorderState.isRecording;
  const isListening = state.isListening || isNativeListening;
  const recordingSeconds = Math.floor((recorderState.durationMillis ?? 0) / 1000);

  const {
    data: translationData,
    isFetching: isTranslating,
    error: translationError,
    refetch: refetchTranslation,
  } = useQuery({
    queryKey: [QUERY.TRANSLATION, state.submittedText, source.code, target.code],
    queryFn: () =>
      fetchTranslation({
        text: state.submittedText,
        sourceCode: source.code,
        targetCode: target.code,
      }),
    enabled: enabled && hasSubmitted,
  });

  const translatedText = translationData?.translatedText ?? "";
  const errorMessage =
    translationError instanceof Error ? translationError.message : null;

  const updateState = (updates: Partial<TranslatorState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const swapLanguages = () => {
    stopSpeaking();
    listenerRef.current?.stop();
    updateState({
      sourceCode: state.targetCode,
      targetCode: state.sourceCode,
      submittedText: state.inputText.trim(),
      isListening: false,
      isSpeaking: false,
      copied: false,
    });
  };

  const translate = () => {
    const trimmed = state.inputText.trim();
    if (!trimmed) return;
    Keyboard.dismiss();
    stopSpeaking();
    if (trimmed === state.submittedText) {
      updateState({ isSpeaking: false, copied: false });
      refetchTranslation();
      return;
    }
    updateState({
      submittedText: trimmed,
      isSpeaking: false,
      copied: false,
    });
  };

  const toggleListening = async () => {
    Keyboard.dismiss();
    stopSpeaking();

    // Native iOS / Android: real microphone recording with expo-audio
    if (Platform.OS !== "web") {
      if (recorderState.isRecording) {
        updateState({ isListening: false, isTranscribing: true, micNotice: null });
        try {
          await audioRecorder.stop();
          const uri = audioRecorder.uri;
          if (!uri) {
            updateState({
              isTranscribing: false,
              micNotice: "No audio captured. Please try again.",
            });
            return;
          }
          const transcript = await transcribeAudioFile(uri, source.code);
          if (transcript) {
            updateState({
              isTranscribing: false,
              inputText: transcript,
              submittedText: transcript,
              micNotice: null,
            });
          } else {
            updateState({
              isTranscribing: false,
              micNotice: "Could not hear clear speech. Please try again.",
            });
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : "";
          updateState({
            isTranscribing: false,
            micNotice:
              msg === "NO_STT_KEY"
                ? `Recorded 0:${String(Math.max(1, recordingSeconds)).padStart(2, "0")}. Add EXPO_PUBLIC_GROQ_API_KEY in .env to convert voice to text.`
                : "Could not transcribe audio. Check your connection or API key.",
          });
        }
        return;
      }

      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        updateState({
          micNotice: "Microphone permission is required to listen.",
        });
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      updateState({
        isListening: true,
        micNotice: null,
        isSpeaking: false,
        copied: false,
      });
      return;
    }

    // Web: Browser SpeechRecognition API
    if (state.isListening) {
      listenerRef.current?.stop();
      listenerRef.current = null;
      return;
    }

    latestTranscriptRef.current = "";
    updateState({
      isListening: true,
      liveTranscript: "",
      micNotice: null,
      isSpeaking: false,
      copied: false,
    });

    listenerRef.current = startVoiceListening(source.voice, {
      onTranscript: (text) => {
        latestTranscriptRef.current = text;
        updateState({
          liveTranscript: text,
          inputText: text,
        });
      },
      onEnd: () => {
        listenerRef.current = null;
        const finalText = latestTranscriptRef.current.trim();
        updateState({
          isListening: false,
          liveTranscript: "",
          ...(finalText
            ? { inputText: finalText, submittedText: finalText }
            : {}),
        });
      },
      onError: (message) => {
        listenerRef.current = null;
        updateState({
          isListening: false,
          liveTranscript: "",
          micNotice: message,
        });
      },
    });
  };

  const clearInput = () => {
    stopSpeaking();
    listenerRef.current?.stop();
    updateState({
      inputText: "",
      submittedText: "",
      isListening: false,
      liveTranscript: "",
      micNotice: null,
      isSpeaking: false,
      copied: false,
    });
  };

  const toggleSpeak = () => {
    if (!translatedText) return;

    if (state.isSpeaking) {
      stopSpeaking();
      updateState({ isSpeaking: false });
      return;
    }

    speakTranslation(translatedText, target, {
      onStart: () => updateState({ isSpeaking: true }),
      onDone: () => updateState({ isSpeaking: false }),
      onError: () => updateState({ isSpeaking: false }),
    });
  };

  const copyOutput = async () => {
    if (!translatedText) return;
    await Clipboard.setStringAsync(translatedText);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
    }
    updateState({ copied: true });
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, copied: false }));
    }, 1800);
  };

  return {
    state,
    source,
    target,
    isListening,
    recordingSeconds,
    canTranslate,
    hasSubmitted,
    translatedText,
    isTranslating,
    errorMessage,
    updateState,
    swapLanguages,
    translate,
    toggleListening,
    clearInput,
    toggleSpeak,
    copyOutput,
    retryTranslation: () => {
      refetchTranslation();
    },
  };
}
