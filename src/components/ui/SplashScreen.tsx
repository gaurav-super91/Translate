import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { THEME } from "../../constants/theme";

type SplashScreenProps = {
  /** Called once the splash has faded out and may be unmounted. */
  onFinish: () => void;
};

/** How long the brand stays on screen before fading. */
const HOLD_MS = 1900;
/** Duration of the fade-out. */
const EXIT_MS = 420;

/**
 * Branded, animated splash overlay shown at cold start. Matches the app's
 * obsidian + lime identity: an ambient aura, a glowing language badge, the
 * app name, a tagline and a thin progress shimmer — then it fades away.
 */
export function SplashScreen({ onFinish }: SplashScreenProps) {
  const finishedRef = useRef(false);

  // Overlay (exit) animation
  const overlayOpacity = useSharedValue(1);
  const overlayScale = useSharedValue(1);

  // Entrance animations
  const badgeOpacity = useSharedValue(0);
  const badgeScale = useSharedValue(0.82);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.45);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(14);
  const tagOpacity = useSharedValue(0);
  const tagY = useSharedValue(10);
  const barWidth = useSharedValue("0%");

  useEffect(() => {
    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish();
    };

    const out = Easing.out(Easing.cubic);

    // Logo badge pops in
    badgeOpacity.value = withTiming(1, { duration: 450, easing: out });
    badgeScale.value = withSpring(1, { damping: 14, stiffness: 140 });
    // Single expanding ripple behind the badge
    ringScale.value = withDelay(
      320,
      withRepeat(
        withTiming(1.9, { duration: 1100, easing: Easing.out(Easing.cubic) }),
        1,
        false
      )
    );
    ringOpacity.value = withDelay(320, withTiming(0, { duration: 1100 }));

    // Title slides up
    titleOpacity.value = withDelay(400, withTiming(1, { duration: 420 }));
    titleY.value = withDelay(400, withTiming(0, { duration: 420, easing: out }));
    // Tagline follows
    tagOpacity.value = withDelay(580, withTiming(1, { duration: 420 }));
    tagY.value = withDelay(580, withTiming(0, { duration: 420, easing: out }));
    // Progress shimmer
    barWidth.value = withDelay(
      240,
      withTiming("100%", { duration: 1500, easing: Easing.inOut(Easing.quad) })
    );

    // Exit
    overlayOpacity.value = withDelay(
      HOLD_MS,
      withTiming(0, { duration: EXIT_MS })
    );
    overlayScale.value = withDelay(
      HOLD_MS,
      withTiming(1.04, { duration: EXIT_MS })
    );
    const timer = setTimeout(finish, HOLD_MS + EXIT_MS);
    return () => clearTimeout(timer);
  }, [
    badgeOpacity,
    badgeScale,
    barWidth,
    onFinish,
    overlayOpacity,
    overlayScale,
    ringOpacity,
    ringScale,
    tagOpacity,
    tagY,
    titleOpacity,
    titleY,
  ]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
    transform: [{ scale: overlayScale.value }],
  }));
  const badgeStyle = useAnimatedStyle(() => ({
    opacity: badgeOpacity.value,
    transform: [{ scale: badgeScale.value }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ scale: ringScale.value }],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));
  const tagStyle = useAnimatedStyle(() => ({
    opacity: tagOpacity.value,
    transform: [{ translateY: tagY.value }],
  }));
  const barStyle = useAnimatedStyle(() => ({ width: barWidth.value }));

  return (
    <Animated.View
      style={overlayStyle}
      className="absolute inset-0 bg-ink items-center justify-center"
      pointerEvents="auto"
      accessibilityViewIsModal
      accessibilityLabel="Translater splash screen"
    >
      {/* Ambient aura */}
      <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <RadialGradient
              id="spPrimary"
              cx="84%"
              cy="10%"
              rx="92%"
              ry="56%"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor="#C9EE1E" stopOpacity="0.5" />
              <Stop offset="50%" stopColor="#4B6919" stopOpacity="0.22" />
              <Stop offset="100%" stopColor={THEME.colors.ink} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient
              id="spBottom"
              cx="14%"
              cy="94%"
              rx="70%"
              ry="50%"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor="#2D6A4F" stopOpacity="0.32" />
              <Stop offset="100%" stopColor={THEME.colors.ink} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="60%" cy="16%" rx="100%" ry="54%" fill="url(#spPrimary)" />
          <Ellipse cx="30%" cy="92%" rx="90%" ry="50%" fill="url(#spBottom)" />
        </Svg>
      </View>

      {/* Logo mark */}
      <View className="items-center px-10">
        <View className="h-28 w-28 items-center justify-center">
          <Animated.View
            style={ringStyle}
            className="absolute h-24 w-24 rounded-full border border-accent/70"
          />
          <View className="absolute h-28 w-28">
            <Svg width="100%" height="100%" viewBox="0 0 112 112">
              <Defs>
                <RadialGradient id="badgeAura" cx="50%" cy="50%" r="50%">
                  <Stop
                    offset="0%"
                    stopColor={THEME.colors.accent}
                    stopOpacity="0.55"
                  />
                  <Stop
                    offset="60%"
                    stopColor="#4B6919"
                    stopOpacity="0.18"
                  />
                  <Stop
                    offset="100%"
                    stopColor={THEME.colors.ink}
                    stopOpacity="0"
                  />
                </RadialGradient>
              </Defs>
              <Circle cx="56" cy="56" r="56" fill="url(#badgeAura)" />
            </Svg>
          </View>
          <Animated.View
            style={badgeStyle}
            className="h-20 w-20 rounded-full bg-surface2 border border-accent/50 items-center justify-center"
          >
            <Ionicons name="language" size={40} color="#D7EB26" />
          </Animated.View>
        </View>

        <Animated.Text
          style={titleStyle}
          className="mt-6 text-[26px] font-bold tracking-tight text-white"
        >
          Translater
        </Animated.Text>
        <Animated.Text
          style={tagStyle}
          className="mt-1 text-sm text-muted"
        >
          Speak. Translate. Connect.
        </Animated.Text>
      </View>

      {/* Progress shimmer */}
      <Animated.View
        style={barStyle}
        className="absolute bottom-16 h-1 rounded-full bg-accent"
      />
    </Animated.View>
  );
}
