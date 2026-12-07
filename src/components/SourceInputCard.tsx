import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import type { Language } from "../data/languages";
import { triggerHaptic } from "../utils/haptics";
import { GlassCard } from "./ui/GlassCard";

type SourceInputCardProps = {
  source: Language;
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
};

export function SourceInputCard({
  source,
  value,
  onChangeText,
  onClear,
}: SourceInputCardProps) {
  return (
    <GlassCard className="mt-3 p-4">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-xs font-medium text-muted">
          {source.flag} {source.name}
        </Text>
        {value.length > 0 ? (
          <Pressable
            onPress={() => {
              triggerHaptic("light");
              onClear();
            }}
            hitSlop={14}
            accessibilityLabel="Clear input text"
            className="h-8 w-8 items-center justify-center rounded-full bg-surface2/80"
          >
            <Ionicons name="close" size={16} color="#D7EB26" />
          </Pressable>
        ) : null}
      </View>

      <TextInput
        className="min-h-[116px] text-[16px] leading-6 text-white"
        placeholder={`Speak or type in ${source.name}…`}
        placeholderTextColor="rgba(255,255,255,0.34)"
        multiline
        textAlignVertical="top"
        value={value}
        onChangeText={onChangeText}
        maxLength={2000}
      />

      <View className="flex-row items-center justify-between mt-3 pt-2.5 border-t border-line">
        <Text className="text-[11px] text-subtle">{value.length} / 2000</Text>
        <Text className="text-[11px] text-muted">Powered by MyMemory API</Text>
      </View>
    </GlassCard>
  );
}
