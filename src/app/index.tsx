import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { LanguageBar } from "../components/LanguageBar";
import { LanguagePicker } from "../components/LanguagePicker";
import { TranslatorHeader } from "../components/TranslatorHeader";
import { VoiceOutputCard } from "../components/VoiceOutputCard";
import { VoicePersonaModal } from "../components/VoicePersonaModal";
import { AmbientScreen } from "../components/ui/AmbientScreen";
import { Button } from "../components/ui/Button";
import { GlassCard } from "../components/ui/GlassCard";
import { VoiceWaveCard } from "../components/ui/VoiceWaveCard";
import { QUERY } from "../constants/query";
import { useAppPreferences } from "../context/AppPreferencesContext";
import { getLanguage } from "../data/languages";
import { getVoicePersona } from "../data/personas";
import { fetchTranslation } from "../services/request";
import {
  QUICK_PHRASES,
  speakTranslation,
  stopSpeaking,
} from "../services/translate";

type TranslatorState = {
  sourceCode: string;
  targetCode: string;
  inputText: string;
  submittedText: string;
  pickerTarget: "source" | "target" | null;
  personaModalOpen: boolean;
  isSpeaking: boolean;
  copied: boolean;
};

export default function HomeScreen() {
  const { hasCompletedOnboarding, selectedPersonaId, setPersonaId } =
    useAppPreferences();

  const [state, setState] = useState<TranslatorState>({
    sourceCode: "en",
    targetCode: "hi",
    inputText: "",
    submittedText: "",
    pickerTarget: null,
    personaModalOpen: false,
    isSpeaking: false,
    copied: false,
  });

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const source = getLanguage(state.sourceCode);
  const target = getLanguage(state.targetCode);
  const persona = getVoicePersona(selectedPersonaId);
  const canTranslate = state.inputText.trim().length > 0;
  const hasSubmitted = state.submittedText.trim().length > 0;

  const {
    data: translationData,
    isFetching: isTranslating,
    error: translationError,
    refetch: refetchTranslation,
  } = useQuery({
    queryKey: [
      QUERY.TRANSLATION,
      state.submittedText,
      source.code,
      target.code,
    ],
    queryFn: () =>
      fetchTranslation({
        text: state.submittedText,
        sourceCode: source.code,
        targetCode: target.code,
      }),
    enabled: hasCompletedOnboarding && hasSubmitted,
  });

  if (!hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  const translatedText = translationData?.translatedText ?? "";
  const errorMessage =
    translationError instanceof Error ? translationError.message : null;

  const updateState = (updates: Partial<TranslatorState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const handleSwapLanguages = () => {
    stopSpeaking();
    updateState({
      sourceCode: state.targetCode,
      targetCode: state.sourceCode,
      submittedText: state.inputText.trim(),
      isSpeaking: false,
      copied: false,
    });
  };

  const handleTranslate = () => {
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

  const handleSelectQuickPhrase = (phraseText: string) => {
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

  const handleSpeakOutput = () => {
    if (!translatedText) return;

    if (state.isSpeaking) {
      stopSpeaking();
      updateState({ isSpeaking: false });
      return;
    }

    speakTranslation(translatedText, target, persona, {
      onStart: () => updateState({ isSpeaking: true }),
      onDone: () => updateState({ isSpeaking: false }),
      onError: () => updateState({ isSpeaking: false }),
    });
  };

  const handleCopyOutput = async () => {
    if (!translatedText) return;
    await Clipboard.setStringAsync(translatedText);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
    }
    updateState({ copied: true });
    setTimeout(() => {
      setState((prev) => ({ ...prev, copied: false }));
    }, 1800);
  };

  return (
    <AmbientScreen aura="subtle">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <TranslatorHeader
          persona={persona}
          onOpenPersona={() => updateState({ personaModalOpen: true })}
          onOpenOnboarding={() => {
            stopSpeaking();
            router.push("/onboarding");
          }}
        />

        <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pt-1 pb-12"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <LanguageBar
            source={source}
            target={target}
            onPressSource={() => updateState({ pickerTarget: "source" })}
            onPressTarget={() => updateState({ pickerTarget: "target" })}
            onSwap={handleSwapLanguages}
          />

          {/* Quick Phrase Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 pt-3.5 pb-1"
          >
            {QUICK_PHRASES.map((phrase) => {
              const active = state.inputText.trim() === phrase.text;
              return (
                <Pressable
                  key={phrase.id}
                  onPress={() => handleSelectQuickPhrase(phrase.text)}
                  className={`rounded-full px-3.5 py-2 border ${
                    active
                      ? "bg-accent/15 border-accent/60"
                      : "bg-glass border-line"
                  }`}
                >
                  <Text
                    className={`text-xs font-medium ${
                      active ? "text-accent" : "text-white/75"
                    }`}
                  >
                    {phrase.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Source Text Glass Card */}
          <GlassCard className="mt-3 p-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs font-medium text-muted">
                {source.flag} {source.name}
              </Text>
              {state.inputText.length > 0 ? (
                <Pressable
                  onPress={() => {
                    stopSpeaking();
                    updateState({
                      inputText: "",
                      submittedText: "",
                      isSpeaking: false,
                      copied: false,
                    });
                  }}
                >
                  <Ionicons name="close-circle" size={18} color="#D7EB26" />
                </Pressable>
              ) : null}
            </View>

            <TextInput
              className="min-h-[116px] text-[16px] leading-6 text-white"
              placeholder={`Speak or type in ${source.name}…`}
              placeholderTextColor="rgba(255,255,255,0.34)"
              multiline
              textAlignVertical="top"
              value={state.inputText}
              onChangeText={(text) => updateState({ inputText: text })}
              maxLength={2000}
            />

            <View className="flex-row items-center justify-between mt-3 pt-2.5 border-t border-line">
              <Text className="text-[11px] text-subtle">
                {state.inputText.length} / 2000
              </Text>
              <Text className="text-[11px] text-muted">
                Powered by MyMemory API
              </Text>
            </View>
          </GlassCard>

          <Button
            variant="primary"
            label={isTranslating ? "Translating…" : "Translate"}
            onPress={handleTranslate}
            disabled={!canTranslate || isTranslating}
            className="mt-4"
            leftIcon={
              <Ionicons
                name="sparkles"
                size={17}
                color={canTranslate ? "#0D0F0E" : "rgba(13,15,14,0.6)"}
              />
            }
          />

          {/* Live Wave Visualizer when speaking */}
          {state.isSpeaking ? (
            <VoiceWaveCard
              isPlaying
              onToggle={handleSpeakOutput}
              height={120}
              className="mt-4"
            />
          ) : null}

          {/* Translation Output + Generate Voice Pill */}
          {hasSubmitted ? (
            <VoiceOutputCard
              target={target}
              persona={persona}
              translatedText={translatedText}
              isLoading={isTranslating}
              errorMessage={errorMessage}
              isSpeaking={state.isSpeaking}
              copied={state.copied}
              onSpeak={handleSpeakOutput}
              onCopy={handleCopyOutput}
              onRetry={() => {
                refetchTranslation();
              }}
            />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <LanguagePicker
        visible={state.pickerTarget === "source"}
        title="From language"
        selectedCode={state.sourceCode}
        onSelect={(lang) => updateState({ sourceCode: lang.code })}
        onClose={() => updateState({ pickerTarget: null })}
      />
      <LanguagePicker
        visible={state.pickerTarget === "target"}
        title="To language"
        selectedCode={state.targetCode}
        onSelect={(lang) => updateState({ targetCode: lang.code })}
        onClose={() => updateState({ pickerTarget: null })}
      />
      <VoicePersonaModal
        visible={state.personaModalOpen}
        selectedId={selectedPersonaId}
        onSelect={(p) => setPersonaId(p.id)}
        onClose={() => updateState({ personaModalOpen: false })}
      />
    </AmbientScreen>
  );
}
