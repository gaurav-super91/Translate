import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { Language } from "../data/languages";
import type { VoicePersona } from "../data/personas";
import { Button } from "./ui/Button";
import { GlassCard } from "./ui/GlassCard";

type VoiceOutputCardProps = {
  target: Language;
  persona: VoicePersona;
  translatedText: string;
  isLoading?: boolean;
  errorMessage?: string | null;
  isSpeaking: boolean;
  copied: boolean;
  onSpeak: () => void;
  onCopy: () => void;
  onRetry?: () => void;
};

/**
 * Output card inspired by Screen 3: frosted glass text panel paired with
 * a full-width dark pill "Generate Voice" action button.
 */
export function VoiceOutputCard({
  target,
  persona,
  translatedText,
  isLoading = false,
  errorMessage = null,
  isSpeaking,
  copied,
  onSpeak,
  onCopy,
  onRetry,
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

          {!isLoading && !errorMessage && translatedText ? (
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
          ) : null}
        </View>

        {isLoading ? (
          <View className="flex-row items-center py-3">
            <ActivityIndicator size="small" color="#D7EB26" />
            <Text className="ml-3 text-sm text-muted">
              Translating to {target.name}…
            </Text>
          </View>
        ) : errorMessage ? (
          <View className="py-1">
            <Text className="text-sm text-red-400">{errorMessage}</Text>
            {onRetry ? (
              <Pressable
                onPress={onRetry}
                className="mt-3 self-start rounded-full bg-surface2 border border-line px-3.5 py-1.5"
              >
                <Text className="text-xs font-semibold text-accent">Retry</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <Text className="text-[19px] leading-7 font-medium text-white">
            {translatedText}
          </Text>
        )}
      </GlassCard>

      {!isLoading && !errorMessage && translatedText ? (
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
      ) : null}
    </View>
  );
}
