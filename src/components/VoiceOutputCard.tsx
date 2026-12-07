import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { Language } from "../data/languages";
import type { VoicePersona } from "../data/personas";
import { Button } from "./ui/Button";
import { GlassCard } from "./ui/GlassCard";

type VoiceOutputCardProps = {
  target: Language;
  persona: VoicePersona;
  translatedText: string;
  romanization?: string;
  isSpeaking: boolean;
  copied: boolean;
  onSpeak: () => void;
  onCopy: () => void;
};

/**
 * Output card inspired by Screen 3: frosted glass text panel paired with
 * a full-width dark pill "Generate Voice" action button.
 */
export function VoiceOutputCard({
  target,
  persona,
  translatedText,
  romanization,
  isSpeaking,
  copied,
  onSpeak,
  onCopy,
}: VoiceOutputCardProps) {
  return (
    <View className="mt-4">
      <GlassCard variant="elevated" className="p-5">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Text className="text-lg mr-2">{target.flag}</Text>
            <Text className="text-[13px] font-semibold text-white/80">
              {target.name}
            </Text>
            <View className="ml-2 rounded-full bg-white/[0.08] px-2.5 py-0.5">
              <Text className="text-[11px] text-white/60">
                {persona.emoji} {persona.title}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onCopy}
            className="flex-row items-center rounded-full bg-surface2 border border-line px-3 py-1.5"
          >
            <Ionicons
              name={copied ? "checkmark" : "copy-outline"}
              size={14}
              color={copied ? "#D7EB26" : "#FFFFFF"}
            />
            <Text
              className={`ml-1.5 text-[11px] font-semibold ${
                copied ? "text-accent" : "text-white/80"
              }`}
            >
              {copied ? "Copied" : "Copy"}
            </Text>
          </Pressable>
        </View>

        <Text className="text-[19px] leading-7 font-medium text-white">
          {translatedText}
        </Text>

        {romanization ? (
          <Text className="mt-2.5 text-[13px] leading-5 text-muted">
            {romanization}
          </Text>
        ) : null}
      </GlassCard>

      <Button
        variant="glass"
        label={isSpeaking ? "Stop Voice" : "Generate Voice"}
        onPress={onSpeak}
        className="mt-3"
        rightIcon={
          <Ionicons
            name={isSpeaking ? "stop-circle" : "pulse"}
            size={18}
            color={isSpeaking ? "#D7EB26" : "#FFFFFF"}
          />
        }
      />
    </View>
  );
}
