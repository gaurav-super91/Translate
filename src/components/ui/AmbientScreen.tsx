import { useEffect, type ReactNode } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import { AuraVariant, THEME } from "../../constants/theme";

type AmbientScreenProps = {
  children: ReactNode;
  aura?: AuraVariant;
  safeArea?: boolean;
  className?: string;
};

/**
 * Full-screen obsidian canvas (#0D0F0E) with floating top-right and
 * bottom-left radial mesh glows.
 */
export function AmbientScreen({
  children,
  aura = "lime",
  safeArea = true,
  className = "",
}: AmbientScreenProps) {
  const preset = THEME.auras[aura];

  const topX = useSharedValue(0);
  const topY = useSharedValue(0);
  const topScale = useSharedValue(1);

  const bottomX = useSharedValue(0);
  const bottomY = useSharedValue(0);
  const bottomScale = useSharedValue(1);

  useEffect(() => {
    const sine = Easing.inOut(Easing.sin);

    topX.value = withRepeat(
      withSequence(
        withTiming(-28, { duration: 5200, easing: sine }),
        withTiming(16, { duration: 5800, easing: sine }),
        withTiming(0, { duration: 4800, easing: sine })
      ),
      -1,
      false
    );
    topY.value = withRepeat(
      withSequence(
        withTiming(26, { duration: 4600, easing: sine }),
        withTiming(-12, { duration: 5400, easing: sine }),
        withTiming(0, { duration: 4600, easing: sine })
      ),
      -1,
      false
    );
    topScale.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 6000, easing: sine }),
        withTiming(0.96, { duration: 6000, easing: sine })
      ),
      -1,
      true
    );

    bottomX.value = withRepeat(
      withSequence(
        withTiming(28, { duration: 5600, easing: sine }),
        withTiming(-14, { duration: 6000, easing: sine }),
        withTiming(0, { duration: 5000, easing: sine })
      ),
      -1,
      false
    );
    bottomY.value = withRepeat(
      withSequence(
        withTiming(-26, { duration: 5000, easing: sine }),
        withTiming(14, { duration: 5600, easing: sine }),
        withTiming(0, { duration: 4800, easing: sine })
      ),
      -1,
      false
    );
    bottomScale.value = withRepeat(
      withSequence(
        withTiming(0.96, { duration: 6400, easing: sine }),
        withTiming(1.08, { duration: 6400, easing: sine })
      ),
      -1,
      true
    );
  }, [bottomScale, bottomX, bottomY, topScale, topX, topY]);

  const topRightStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: topX.value },
      { translateY: topY.value },
      { scale: topScale.value },
    ],
  }));

  const bottomLeftStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: bottomX.value },
      { translateY: bottomY.value },
      { scale: bottomScale.value },
    ],
  }));

  return (
    <View className={`flex-1 bg-ink ${className}`}>
      <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
        {/* Floating Top-Right Aura */}
        <Animated.View
          style={[
            topRightStyle,
            { position: "absolute", top: -40, left: -40, right: -40, bottom: -40 },
          ]}
        >
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <RadialGradient
                id="auraPrimary"
                cx={preset.cx}
                cy={preset.cy}
                rx={preset.rx}
                ry={preset.ry}
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0%" stopColor={preset.primary} stopOpacity="0.68" />
                <Stop offset="48%" stopColor={preset.secondary} stopOpacity="0.32" />
                <Stop offset="100%" stopColor={THEME.colors.ink} stopOpacity="0" />
              </RadialGradient>
              <RadialGradient
                id="auraSecondary"
                cx={aura === "lime" || aura === "subtle" ? "20%" : "82%"}
                cy="18%"
                rx="70%"
                ry="44%"
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0%" stopColor={preset.secondary} stopOpacity="0.36" />
                <Stop offset="65%" stopColor={THEME.colors.ink} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Ellipse cx="58%" cy="22%" rx="100%" ry="56%" fill="url(#auraPrimary)" />
            <Ellipse cx="50%" cy="24%" rx="95%" ry="46%" fill="url(#auraSecondary)" />
          </Svg>
        </Animated.View>

        {/* Floating Bottom-Left Aura */}
        <Animated.View
          style={[
            bottomLeftStyle,
            { position: "absolute", top: -40, left: -40, right: -40, bottom: -40 },
          ]}
        >
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <RadialGradient
                id="auraBottomLeft"
                cx="16%"
                cy="92%"
                rx={preset.rx}
                ry={preset.ry}
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0%" stopColor={preset.primary} stopOpacity="0.68" />
                <Stop offset="48%" stopColor={preset.secondary} stopOpacity="0.32" />
                <Stop offset="100%" stopColor={THEME.colors.ink} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Ellipse cx="42%" cy="78%" rx="100%" ry="56%" fill="url(#auraBottomLeft)" />
          </Svg>
        </Animated.View>
      </View>

      {safeArea ? (
        <SafeAreaView className="flex-1">{children}</SafeAreaView>
      ) : (
        <View className="flex-1">{children}</View>
      )}
    </View>
  );
}
