import { Ionicons } from "@expo/vector-icons";
import { Redirect, router } from "expo-router";
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { LanguageBar } from "../components/LanguageBar";
import { LanguagePicker } from "../components/LanguagePicker";
import { SourceInputCard } from "../components/SourceInputCard";
import { TranslatorHeader } from "../components/TranslatorHeader";
import { VoiceOutputCard } from "../components/VoiceOutputCard";
import { AmbientScreen } from "../components/ui/AmbientScreen";
import { Button } from "../components/ui/Button";
import { GlowingMicBubble } from "../components/ui/GlowingMicBubble";
import { VoiceWaveCard } from "../components/ui/VoiceWaveCard";
import { useAppPreferences } from "../context/AppPreferencesContext";
import { useTranslator } from "../hooks/useTranslator";
import { stopSpeaking } from "../services/translate";

export default function HomeScreen() {
  const { user, logout } = useAppPreferences();
  const isReady = Boolean(user);

  const {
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
    retryTranslation,
  } = useTranslator(isReady);

  if (!user) {
    return <Redirect href="/login" />;
  }

  return (
    <AmbientScreen aura="subtle">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <TranslatorHeader
          user={user}
          onLogout={() => {
            stopSpeaking();
            logout();
            router.replace("/login");
          }}
        />

        <View className="px-5 pt-1 pb-2">
          <LanguageBar
            source={source}
            target={target}
            onPressSource={() => {
              Keyboard.dismiss();
              updateState({ pickerTarget: "source" });
            }}
            onPressTarget={() => {
              Keyboard.dismiss();
              updateState({ pickerTarget: "target" });
            }}
            onSwap={swapLanguages}
          />
        </View>

        <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pt-1 pb-12"
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
        >

          {/* Glowing Interactive Voice Bubble */}
          <GlowingMicBubble
            isListening={isListening}
            isTranscribing={state.isTranscribing}
            recordingSeconds={recordingSeconds}
            languageName={source.name}
            liveTranscript={state.liveTranscript}
            notice={state.micNotice}
            onPress={toggleListening}
            className="mt-1"
          />

          <SourceInputCard
            source={source}
            value={state.inputText}
            onChangeText={(inputText) => updateState({ inputText })}
            onClear={clearInput}
          />

          <Button
            variant="primary"
            label={isTranslating ? "Translating…" : "Translate"}
            onPress={translate}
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

          {state.isSpeaking ? (
            <VoiceWaveCard
              isPlaying
              onToggle={toggleSpeak}
              height={120}
              className="mt-4"
            />
          ) : null}

          {hasSubmitted ? (
            <VoiceOutputCard
              target={target}
              translatedText={translatedText}
              isLoading={isTranslating}
              errorMessage={errorMessage}
              isSpeaking={state.isSpeaking}
              copied={state.copied}
              onSpeak={toggleSpeak}
              onCopy={copyOutput}
              onRetry={retryTranslation}
            />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      {state.pickerTarget !== null ? (
        <LanguagePicker
          visible
          title={
            state.pickerTarget === "source" ? "From language" : "To language"
          }
          selectedCode={
            state.pickerTarget === "source"
              ? state.sourceCode
              : state.targetCode
          }
          onSelect={(lang) => {
            if (state.pickerTarget === "source") {
              updateState({ sourceCode: lang.code });
            } else {
              updateState({ targetCode: lang.code });
            }
          }}
          onClose={() => updateState({ pickerTarget: null })}
        />
      ) : null}
    </AmbientScreen>
  );
}
