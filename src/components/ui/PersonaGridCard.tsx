import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform, Pressable, Text, View } from "react-native";

type PersonaGridCardProps = {
  title: string;
  subtitle: string;
  emoji?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  badgeBg?: string;
  selected?: boolean;
  onPress?: () => void;
  className?: string;
};

/**
 * Signature Screen-2 frosted glass 2x2 grid tile with circular pastel avatar/badge,
 * crisp title, and muted category label.
 */
export function PersonaGridCard({
  title,
  subtitle,
  emoji,
  iconName = "sparkles",
  badgeBg = "#F3C6DE",
  selected = false,
  onPress,
  className = "",
}: PersonaGridCardProps) {
  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync().catch(() => {});
    }
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`rounded-3xl px-4 py-5 items-center border ${
        selected
          ? "bg-white/[0.15] border-accent"
          : "bg-white/[0.09] border-white/[0.12]"
      } ${className}`}
    >
      <View
        style={{ backgroundColor: badgeBg }}
        className="h-14 w-14 rounded-full items-center justify-center mb-3"
      >
        {emoji ? (
          <Text className="text-2xl">{emoji}</Text>
        ) : (
          <Ionicons name={iconName} size={24} color="#0D0F0E" />
        )}
      </View>
      <Text
        numberOfLines={1}
        className="text-white text-[14px] font-semibold text-center"
      >
        {title}
      </Text>
      <Text
        numberOfLines={1}
        className="text-white/55 text-[12px] mt-0.5 text-center"
      >
        {subtitle}
      </Text>
    </Pressable>
  );
}
