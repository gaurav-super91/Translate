import { Text, View } from "react-native";

type HighlightedTranscriptProps = {
  badge?: string;
  mutedPrefix: string;
  activePhrase: string;
  className?: string;
};

/**
 * Floating time/status pill paired with a live transcript line where the
 * active spoken phrase is highlighted in crisp white.
 */
export function HighlightedTranscript({
  badge = "0:03",
  mutedPrefix,
  activePhrase,
  className = "",
}: HighlightedTranscriptProps) {
  return (
    <View className={`items-center ${className}`}>
      <View className="rounded-full bg-white/[0.09] border border-white/[0.08] px-3.5 py-1.5 mb-3">
        <Text className="text-white/75 text-[12px] font-medium tracking-wide">
          {badge}
        </Text>
      </View>
      <Text className="text-center text-[17px] leading-6">
        <Text className="text-white/55">{mutedPrefix} </Text>
        <Text className="text-white font-semibold">{activePhrase}</Text>
      </Text>
    </View>
  );
}
