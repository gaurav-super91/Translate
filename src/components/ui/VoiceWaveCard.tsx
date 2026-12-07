import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { THEME } from "../../constants/theme";

type VoiceWaveCardProps = {
  isPlaying?: boolean;
  onToggle?: () => void;
  iconName?: keyof typeof Ionicons.glyphMap;
  height?: number;
  className?: string;
};

/**
 * Signature Screen-1 audio card: dark rounded container with a glowing lime wave crest
 * and centered glassmorphic Play/Pause/Mic halo control.
 */
export function VoiceWaveCard({
  isPlaying = true,
  onToggle,
  iconName,
  height = 176,
  className = "",
}: VoiceWaveCardProps) {
  const waveShift = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isPlaying) {
      waveShift.value = withRepeat(
        withSequence(
          withTiming(-14, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
          withTiming(10, { duration: 1800, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      waveShift.value = withTiming(0, { duration: 350 });
      pulse.value = withTiming(1, { duration: 350 });
    }
  }, [isPlaying, pulse, waveShift]);

  const waveAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: waveShift.value }],
  }));

  const haloAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const resolvedIcon: keyof typeof Ionicons.glyphMap =
    iconName ?? (isPlaying ? "pause" : "play");

  return (
    <View
      style={{ height }}
      className={`w-full rounded-4xl border border-line bg-surface/90 overflow-hidden items-center justify-center ${className}`}
    >
      {/* Animated glowing lime wave crest along the top ridge */}
      <Animated.View
        pointerEvents="none"
        style={[
          waveAnimatedStyle,
          { position: "absolute", top: -4, left: -24, right: -24, bottom: 0 },
        ]}
      >
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 360 180"
          preserveAspectRatio="none"
        >
          <Defs>
            <LinearGradient id="limeCrestFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={THEME.colors.accent} stopOpacity="0.95" />
              <Stop offset="35%" stopColor="#8AA818" stopOpacity="0.45" />
              <Stop offset="100%" stopColor="#171918" stopOpacity="0.95" />
            </LinearGradient>
            <LinearGradient id="darkMaskFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#262B1A" stopOpacity="0.96" />
              <Stop offset="55%" stopColor="#161816" stopOpacity="0.99" />
              <Stop offset="100%" stopColor="#111312" stopOpacity="1" />
            </LinearGradient>
          </Defs>

          {/* Back glowing lime silhouette */}
          <Path
            d="M0,48 C58,14 102,4 152,26 C206,50 248,18 302,38 C328,48 346,42 360,36 L360,180 L0,180 Z"
            fill="url(#limeCrestFill)"
          />

          {/* Secondary subtle chartreuse crest */}
          <Path
            d="M0,56 C72,34 128,12 192,38 C248,60 296,24 360,46"
            fill="none"
            stroke={THEME.colors.accent}
            strokeWidth="2.5"
            strokeOpacity="0.9"
          />

          {/* Foreground dark fluid body leaving the glowing crest exposed */}
          <Path
            d="M0,66 C64,46 122,22 184,48 C244,72 300,44 360,56 L360,180 L0,180 Z"
            fill="url(#darkMaskFill)"
          />
        </Svg>
      </Animated.View>

      {/* Centered Glassmorphic Halo Control */}
      <Animated.View style={haloAnimatedStyle}>
        <Pressable
          onPress={onToggle}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? "Pause voice stream" : "Play voice stream"}
          className="h-20 w-20 rounded-full bg-white/[0.10] border border-white/[0.15] items-center justify-center"
        >
          <View className="h-14 w-14 rounded-full bg-ink/80 border border-white/[0.08] items-center justify-center">
            <Ionicons
              name={resolvedIcon}
              size={24}
              color="#FFFFFF"
              style={resolvedIcon === "play" ? { marginLeft: 2 } : undefined}
            />
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}
