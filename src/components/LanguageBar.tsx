import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { Language } from "../data/languages";
import { triggerHaptic } from "../utils/haptics";
import { GlassCard } from "./ui/GlassCard";

type LanguageBarProps = {
  source: Language;
  target: Language;
  onPressSource: () => void;
  onPressTarget: () => void;
  onSwap: () => void;
};

export function LanguageBar({
  source,
  target,
  onPressSource,
  onPressTarget,
  onSwap,
}: LanguageBarProps) {
  const handleSwap = () => {
    triggerHaptic("medium");
    onSwap();
  };

  return (
    <GlassCard className="flex-row items-center p-2">
      <Pressable
        onPress={() => {
          triggerHaptic("selection");
          onPressSource();
        }}
        hitSlop={8}
        className="flex-1 items-center rounded-2xl px-3 py-2.5"
      >
        <Text className="text-[11px] font-medium text-muted">From</Text>
        <View className="flex-row items-center mt-1">
          <Text className="text-xl mr-2">{source.flag}</Text>
          <Text
            numberOfLines={1}
            className="text-[15px] font-semibold text-white"
          >
            {source.name}
          </Text>
          <Ionicons
            name="chevron-down"
            size={14}
            color="rgba(255,255,255,0.55)"
            style={{ marginLeft: 4 }}
          />
        </View>
      </Pressable>

      <Pressable
        onPress={handleSwap}
        accessibilityLabel="Swap languages"
        className="h-11 w-11 items-center justify-center rounded-full bg-accent"
      >
        <Ionicons name="swap-horizontal" size={20} color="#0D0F0E" />
      </Pressable>

      <Pressable
        onPress={() => {
          triggerHaptic("selection");
          onPressTarget();
        }}
        hitSlop={8}
        className="flex-1 items-center rounded-2xl px-3 py-2.5"
      >
        <Text className="text-[11px] font-medium text-muted">To</Text>
        <View className="flex-row items-center mt-1">
          <Text className="text-xl mr-2">{target.flag}</Text>
          <Text
            numberOfLines={1}
            className="text-[15px] font-semibold text-white"
          >
            {target.name}
          </Text>
          <Ionicons
            name="chevron-down"
            size={14}
            color="rgba(255,255,255,0.55)"
            style={{ marginLeft: 4 }}
          />
        </View>
      </Pressable>
    </GlassCard>
  );
}
