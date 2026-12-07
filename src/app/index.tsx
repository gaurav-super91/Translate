import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Redirect, router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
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
import { useAppPreferences } from "../context/AppPreferencesContext";
import { getLanguage } from "../data/languages";
import { getVoicePersona } from "../data/personas";
import {
  QUICK_PHRASES,
  speakTranslation,
  stopSpeaking,
  translateLocal,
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
    inputText: "Consistency is the key to natural fluency.",
    submittedText: "Consistency is the key to natural fluency.",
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

  const translation = useMemo(
    () => translateLocal(state.submittedText, source, target),
    [state.submittedText, source, target]
  );

  if (!hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }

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
    if (!canTranslate) return;
    stopSpeaking();
    updateState({
      submittedText: state.inputText.trim(),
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
    if (!translation.translatedText) return;

    if (state.isSpeaking) {
      stopSpeaking();
      updateState({ isSpeaking: false });
      return;
    }

    speakTranslation(translation.translatedText, target, persona, {
      onStart: () => updateState({ isSpeaking: true }),
      onDone: () => updateState({ isSpeaking: false }),
      onError: () => updateState({ isSpeaking: false }),
    });
  };

  const handleCopyOutput = async () => {
    if (!translation.translatedText) return;
    await Clipboard.setStringAsync(translation.translatedText);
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
                Tap Translate or swap anytime
              </Text>
            </View>
          </GlassCard>

          <Button
            variant="primary"
            label="Translate"
            onPress={handleTranslate}
            disabled={!canTranslate}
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
          {translation.translatedText ? (
            <VoiceOutputCard
              target={target}
              persona={persona}
              translatedText={translation.translatedText}
              romanization={translation.romanization}
              isSpeaking={state.isSpeaking}
              copied={state.copied}
              onSpeak={handleSpeakOutput}
              onCopy={handleCopyOutput}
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
