import * as Haptics from "expo-haptics";
import type { ReactNode } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type ButtonVariant = "primary" | "secondary" | "glass" | "icon";

type ButtonProps = {
  label?: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  haptic?: boolean;
  accessibilityLabel?: string;
};

const CONTAINER_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-accent rounded-full py-4 px-6 flex-row items-center justify-center",
  secondary:
    "bg-surface2 border border-line rounded-full py-4 px-6 flex-row items-center justify-center",
  glass:
    "bg-surface3/90 border border-line rounded-full py-3.5 px-5 flex-row items-center justify-center",
  icon: "h-10 w-10 rounded-full bg-surface2 border border-line items-center justify-center",
};

const LABEL_VARIANTS: Record<ButtonVariant, string> = {
  primary: "text-ink text-[15px] font-bold tracking-tight",
  secondary: "text-white text-[15px] font-semibold tracking-tight",
  glass: "text-white text-[14px] font-semibold tracking-tight",
  icon: "text-white text-sm font-semibold",
};

/**
 * Pill CTA and glass action button with spring press feedback and subtle haptics.
 */
export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  leftIcon,
  rightIcon,
  className = "",
  haptic = true,
  accessibilityLabel,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (disabled) return;
    // Reanimated shared values are intentionally mutable; the immutability rule is a false positive here.
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withSpring(0.96, { damping: 18, stiffness: 320 });
  };

  const handlePressOut = () => {
    // Reanimated shared values are intentionally mutable; the immutability rule is a false positive here.
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withSpring(1, { damping: 18, stiffness: 320 });
  };

  const handlePress = () => {
    if (disabled) return;
    if (haptic && Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress?.();
  };

  return (
    <Animated.View
      style={animatedStyle}
      className={variant === "icon" ? "" : ""}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        className={`${CONTAINER_VARIANTS[variant]} ${
          disabled ? "opacity-40" : ""
        } ${className}`}
      >
        {leftIcon ? (
          <View className={label ? "mr-2" : ""}>{leftIcon}</View>
        ) : null}
        {label ? (
          <Text className={LABEL_VARIANTS[variant]}>{label}</Text>
        ) : null}
        {rightIcon ? (
          <View className={label ? "ml-2" : ""}>{rightIcon}</View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}
