import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { AmbientScreen } from "../components/ui/AmbientScreen";
import { Button } from "../components/ui/Button";
import { GlassCard } from "../components/ui/GlassCard";
import { HighlightedTranscript } from "../components/ui/HighlightedTranscript";
import { PaginationDots } from "../components/ui/PaginationDots";
import { PersonaGridCard } from "../components/ui/PersonaGridCard";
import { VoiceWaveCard } from "../components/ui/VoiceWaveCard";
import type { AuraVariant } from "../constants/theme";
import { getLanguage } from "../data/languages";
import { VOICE_PERSONAS, getVoicePersona } from "../data/personas";
import { useAppPreferences } from "../context/AppPreferencesContext";
import { speakTranslation, stopSpeaking } from "../services/translate";

type OnboardingState = {
  slideIndex: number;
  wavePlaying: boolean;
  ttsPlaying: boolean;
};

const SLIDES: {
  aura: AuraVariant;
  title: string;
  description: string;
}[] = [
  {
    aura: "lime",
    title: "Supercharge your Voice",
    description:
      "Transform your speech across languages with live wave recognition and effortless voice translation.",
  },
  {
    aura: "emerald",
    title: "AI Voice Styles",
    description:
      "Instantly adapt your translated voice to sound natural, local, refined, or crystal clear.",
  },
  {
    aura: "teal",
    title: "Text-to-Speech",
    description:
      "Convert translated text into natural-sounding speech with our neural voice technology.",
  },
];

const SAMPLE_PASSAGE =
  "Consistency is key when communicating across cultures. Speak naturally and let your voice carry the exact tone, clarity, and warmth you intend — whether ordering coffee in Tokyo, leading a meeting in Madrid, or connecting with friends everywhere.";

export default function OnboardingScreen() {
  const { selectedPersonaId, setPersonaId, completeOnboarding } =
    useAppPreferences();

  const [state, setState] = useState<OnboardingState>({
    slideIndex: 0,
    wavePlaying: true,
    ttsPlaying: false,
  });

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const currentSlide = SLIDES[state.slideIndex];
  const isLastSlide = state.slideIndex === SLIDES.length - 1;
  const activePersona = getVoicePersona(selectedPersonaId);
  const english = getLanguage("en");

  const finishOnboarding = () => {
    stopSpeaking();
    completeOnboarding();
    router.replace("/");
  };

  const handleNext = () => {
    stopSpeaking();
    if (isLastSlide) {
      finishOnboarding();
      return;
    }
    setState((prev) => ({
      ...prev,
      slideIndex: prev.slideIndex + 1,
      ttsPlaying: false,
    }));
  };

  const handleToggleTts = () => {
    if (state.ttsPlaying) {
      stopSpeaking();
      setState((prev) => ({ ...prev, ttsPlaying: false }));
      return;
    }

    speakTranslation(SAMPLE_PASSAGE, english, activePersona, {
      onStart: () => setState((prev) => ({ ...prev, ttsPlaying: true })),
      onDone: () => setState((prev) => ({ ...prev, ttsPlaying: false })),
      onError: () => setState((prev) => ({ ...prev, ttsPlaying: false })),
    });
  };

  const handleSelectPersona = (personaId: string) => {
    setPersonaId(personaId);
    const chosen = getVoicePersona(personaId);
    speakTranslation(`Voice style set to ${chosen.title}.`, english, chosen);
  };

  return (
    <AmbientScreen aura={currentSlide.aura}>
      <View className="flex-1 justify-between px-6 pt-6 pb-7">
        {/* Hero Stage */}
        <ScrollView
          contentContainerClassName="flex-grow justify-center py-4"
          showsVerticalScrollIndicator={false}
        >
          {state.slideIndex === 0 ? (
            <View className="items-center">
              <HighlightedTranscript
                badge="0:03"
                mutedPrefix="Consistency is"
                activePhrase="a key"
                className="mb-7"
              />
              <VoiceWaveCard
                isPlaying={state.wavePlaying}
                onToggle={() =>
                  setState((prev) => ({
                    ...prev,
                    wavePlaying: !prev.wavePlaying,
                  }))
                }
                height={186}
              />
            </View>
          ) : null}

          {state.slideIndex === 1 ? (
            <View className="flex-row flex-wrap -mx-1.5">
              {VOICE_PERSONAS.map((persona) => (
                <View key={persona.id} className="w-1/2 px-1.5 mb-3">
                  <PersonaGridCard
                    title={persona.title}
                    subtitle={persona.subtitle}
                    emoji={persona.emoji}
                    badgeBg={persona.badgeBg}
                    selected={persona.id === selectedPersonaId}
                    onPress={() => handleSelectPersona(persona.id)}
                  />
                </View>
              ))}
            </View>
          ) : null}

          {state.slideIndex === 2 ? (
            <View>
              <GlassCard variant="elevated" className="p-5">
                <Text className="text-[13.5px] leading-6 text-white/85">
                  {SAMPLE_PASSAGE}
                </Text>
              </GlassCard>

              <Button
                variant="glass"
                label={state.ttsPlaying ? "Stop Voice" : "Generate Voice"}
                onPress={handleToggleTts}
                className="mt-4"
                rightIcon={
                  <Ionicons
                    name={state.ttsPlaying ? "stop-circle" : "pulse"}
                    size={18}
                    color={state.ttsPlaying ? "#D7EB26" : "#FFFFFF"}
                  />
                }
              />
            </View>
          ) : null}
        </ScrollView>

        {/* Bottom Narrative & Controls */}
        <View className="pt-4">
          <Text className="text-[26px] font-bold tracking-tight text-white text-center">
            {currentSlide.title}
          </Text>
          <Text className="mt-2.5 text-[14px] leading-5 text-muted text-center px-3">
            {currentSlide.description}
          </Text>

          <PaginationDots
            total={SLIDES.length}
            activeIndex={state.slideIndex}
            className="mt-7 mb-6"
          />

          {isLastSlide ? (
            <Button
              variant="primary"
              label="Get Started"
              onPress={finishOnboarding}
            />
          ) : (
            <View className="flex-row items-center gap-3">
              <View className="flex-1">
                <Button
                  variant="secondary"
                  label="Skip"
                  onPress={finishOnboarding}
                />
              </View>
              <View className="flex-1">
                <Button
                  variant="primary"
                  label="Next"
                  onPress={handleNext}
                />
              </View>
            </View>
          )}
        </View>
      </View>
    </AmbientScreen>
  );
}
