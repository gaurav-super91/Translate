import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { VoicePersona } from "../data/personas";

type TranslatorHeaderProps = {
  persona: VoicePersona;
  onOpenPersona: () => void;
  onOpenOnboarding: () => void;
};

export function TranslatorHeader({
  persona,
  onOpenPersona,
  onOpenOnboarding,
}: TranslatorHeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-5 pt-3 pb-3">
      <View className="flex-row items-center">
        <View className="h-10 w-10 items-center justify-center rounded-2xl bg-accent">
          <Ionicons name="language" size={20} color="#0D0F0E" />
        </View>
        <View className="ml-3">
          <Text className="text-[22px] font-extrabold tracking-tight text-white">
            <Text className="text-white">Trans</Text>
            <Text className="text-accent">later</Text>
          </Text>
          <Text className="text-[11px] text-muted -mt-0.5">
            Neural Voice Studio
          </Text>
        </View>
      </View>

      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={onOpenPersona}
          className="flex-row items-center rounded-full bg-glass border border-line px-3 py-2"
        >
          <Text className="text-sm mr-1.5">{persona.emoji}</Text>
          <Text className="text-xs font-semibold text-white">
            {persona.title.split(" ")[0]}
          </Text>
          <Ionicons
            name="chevron-down"
            size={12}
            color="rgba(255,255,255,0.6)"
            style={{ marginLeft: 4 }}
          />
        </Pressable>

        <Pressable
          onPress={onOpenOnboarding}
          accessibilityLabel="Replay onboarding"
          className="h-10 w-10 items-center justify-center rounded-full bg-surface2 border border-line"
        >
          <Ionicons name="sparkles-outline" size={18} color="#D7EB26" />
        </Pressable>
      </View>
    </View>
  );
}
