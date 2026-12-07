import { useQuery } from "@tanstack/react-query";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { Keyboard, Platform } from "react-native";
import { QUERY } from "../constants/query";
import { getLanguage } from "../data/languages";
import { fetchTranslation } from "../services/request";
import { speakTranslation, stopSpeaking } from "../services/translate";

type TranslatorState = {
  sourceCode: string;
  targetCode: string;
  inputText: string;
  submittedText: string;
  pickerTarget: "source" | "target" | null;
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
    isSpeaking: false,
    copied: false,
  });

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const source = getLanguage(state.sourceCode);
  const target = getLanguage(state.targetCode);
  const canTranslate = state.inputText.trim().length > 0;
  const hasSubmitted = state.submittedText.trim().length > 0;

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
    updateState({
      sourceCode: state.targetCode,
      targetCode: state.sourceCode,
      submittedText: state.inputText.trim(),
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

  const selectQuickPhrase = (phraseText: string) => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync().catch(() => {});
    }
    stopSpeaking();
    updateState({
      inputText: phraseText,
      submittedText: phraseText,
      isSpeaking: false,
      copied: false,
    });
  };

  const clearInput = () => {
    stopSpeaking();
    updateState({
      inputText: "",
      submittedText: "",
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
    canTranslate,
    hasSubmitted,
    translatedText,
    isTranslating,
    errorMessage,
    updateState,
    swapLanguages,
    translate,
    selectQuickPhrase,
    clearInput,
    toggleSpeak,
    copyOutput,
    retryTranslation: () => {
      refetchTranslation();
    },
  };
}
