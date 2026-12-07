import type { ReactNode } from "react";
import { View } from "react-native";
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
 * Full-screen obsidian canvas (#0D0F0E) with an organic top-edge radial mesh glow
 * matching the Translater dark glass aesthetic.
 */
export function AmbientScreen({
  children,
  aura = "lime",
  safeArea = true,
  className = "",
}: AmbientScreenProps) {
  const preset = THEME.auras[aura];

  const content = (
    <View className={`flex-1 bg-ink ${className}`}>
      <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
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
          <Ellipse cx="58%" cy="22%" rx="100%" ry="56%" fill="url(#auraPrimary)" />
          <Ellipse cx="50%" cy="24%" rx="95%" ry="46%" fill="url(#auraSecondary)" />
          <Ellipse cx="42%" cy="78%" rx="100%" ry="56%" fill="url(#auraBottomLeft)" />
        </Svg>
      </View>
      {safeArea ? (
        <SafeAreaView className="flex-1">{children}</SafeAreaView>
      ) : (
        <View className="flex-1">{children}</View>
      )}
    </View>
  );

  return content;
}
