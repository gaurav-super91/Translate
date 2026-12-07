import { Platform } from "react-native";

type WebSpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: WebSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type WebSpeechRecognitionEvent = {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
};

export type VoiceListenerCallbacks = {
  onTranscript: (text: string, isFinal: boolean) => void;
  onEnd: () => void;
  onError: (message: string) => void;
};

export type VoiceListenerHandle = {
  stop: () => void;
};

/**
 * Starts real microphone speech recognition using Web Speech API on Web.
 * On Expo Go (iOS/Android), on-device STT requires a Development Build
 * (@jamsch/expo-speech-recognition) or a cloud STT API with expo-audio.
 */
export function startVoiceListening(
  locale: string,
  callbacks: VoiceListenerCallbacks
): VoiceListenerHandle {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const win = window as unknown as {
      SpeechRecognition?: new () => WebSpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => WebSpeechRecognitionInstance;
    };
    const RecognitionCtor =
      win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (RecognitionCtor) {
      const recognition = new RecognitionCtor();
      recognition.lang = locale;
      recognition.interimResults = true;
      recognition.continuous = false;

      let finished = false;

      recognition.onresult = (event) => {
        let combined = "";
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (res[0]?.transcript) {
            combined += res[0].transcript;
          }
          if (res.isFinal) {
            hasFinal = true;
          }
        }
        const transcript = combined.trim();
        if (transcript) {
          callbacks.onTranscript(transcript, hasFinal);
        }
      };

      recognition.onerror = (event) => {
        if (finished) return;
        finished = true;
        if (event.error === "not-allowed") {
          callbacks.onError("Microphone permission denied.");
        } else {
          callbacks.onError("Could not hear speech. Please try again.");
        }
      };

      recognition.onend = () => {
        if (finished) return;
        finished = true;
        callbacks.onEnd();
      };

      try {
        recognition.start();
        return {
          stop: () => {
            if (!finished) {
              try {
                recognition.stop();
              } catch {
                finished = true;
                callbacks.onEnd();
              }
            }
          },
        };
      } catch {
        callbacks.onError("Could not start microphone in this browser.");
        return { stop: () => {} };
      }
    }
  }

  callbacks.onError(
    "Live mic requires a Development Build or Web browser (Expo Go does not bundle native speech recognition)."
  );
  return { stop: () => {} };
}
