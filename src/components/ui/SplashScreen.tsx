import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { THEME } from "../../constants/theme";

type SplashScreenProps = {
  /** Called once the splash has faded out and may be unmounted. */
  onFinish: () => void;
};

/** How long the brand stays on screen before fading. */
const HOLD_MS = 2300;
/** Duration of the fade-out. */
const EXIT_MS = 460;

/** Orbiting particle positions around the logo badge (angle in degrees). */
const ORBIT_DOTS = [
  { angle: 30 },
  { angle: 120 },
  { angle: 210 },
  { angle: 300 },
];

/**
 * Branded, animated splash overlay shown at cold start. Matches the app's
 * obsidian + lime identity: ambient auras, a glowing badge with an orbiting
 * ring, the app name, a tagline and a glowing progress shimmer — then it
 * fades away.
 */
export function SplashScreen({ onFinish }: SplashScreenProps) {
  const finishedRef = useRef(false);

  // Overlay (exit) animation
  const overlayOpacity = useSharedValue(1);
  const overlayScale = useSharedValue(1);

  // Entrance animations
  const badgeOpacity = useSharedValue(0);
  const badgeScale = useSharedValue(0.8);
  const glowScale = useSharedValue(0.4);
  const glowOpacity = useSharedValue(0);
  const ringSpin = useSharedValue(0);
  const ringOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(16);
  const taglineOpacity = useSharedValue(0);
  const taglineY = useSharedValue(12);
  const barWidth = useSharedValue("0%");

  useEffect(() => {
    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish();
    };

    const out = Easing.out(Easing.cubic);

    // Logo badge pops in
    badgeOpacity.value = withTiming(1, { duration: 480, easing: out });
    badgeScale.value = withSpring(1, { damping: 13, stiffness: 150 });

    // Soft breathing glow behind the badge
    glowOpacity.value = withDelay(120, withTiming(0.85, { duration: 500 }));
    glowScale.value = withDelay(
      120,
      withSequence(
        withTiming(1.1, { duration: 800, easing: Easing.inOut(Easing.quad) }),
        withRepeat(
          withTiming(1.02, {
            duration: 900,
            easing: Easing.inOut(Easing.quad),
          }),
          -1,
          true,
        ),
      ),
    );

    // Orbit ring: spins forever, fades in
    ringSpin.value = withDelay(
      200,
      withRepeat(
        withTiming(360, { duration: 16000, easing: Easing.linear }),
        -1,
        false,
      ),
    );
    ringOpacity.value = withDelay(200, withTiming(1, { duration: 600 }));

    // Title slides up
    titleOpacity.value = withDelay(520, withTiming(1, { duration: 440 }));
    titleY.value = withDelay(
      520,
      withTiming(0, { duration: 440, easing: out }),
    );
    // Tagline follows
    taglineOpacity.value = withDelay(700, withTiming(1, { duration: 420 }));
    taglineY.value = withDelay(
      700,
      withTiming(0, { duration: 420, easing: out }),
    );

    // Progress shimmer + glow
    barWidth.value = withDelay(
      260,
      withTiming("100%", { duration: 1800, easing: Easing.inOut(Easing.quad) }),
    );

    // Exit
    overlayOpacity.value = withDelay(
      HOLD_MS,
      withTiming(0, { duration: EXIT_MS }),
    );
    overlayScale.value = withDelay(
      HOLD_MS,
      withTiming(1.045, { duration: EXIT_MS }),
    );
    const timer = setTimeout(finish, HOLD_MS + EXIT_MS);
    return () => clearTimeout(timer);
  }, [
    badgeOpacity,
    badgeScale,
    barWidth,
    glowOpacity,
    glowScale,
    onFinish,
    overlayOpacity,
    overlayScale,
    ringOpacity,
    ringSpin,
    taglineOpacity,
    taglineY,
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
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ rotate: `${ringSpin.value}deg` }],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineY.value }],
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
              <Stop offset="50%" stopColor="#4B6919" stopOpacity="0.24" />
              <Stop
                offset="100%"
                stopColor={THEME.colors.ink}
                stopOpacity="0"
              />
            </RadialGradient>
            <RadialGradient
              id="spBottom"
              cx="14%"
              cy="94%"
              rx="70%"
              ry="50%"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor="#2D6A4F" stopOpacity="0.34" />
              <Stop
                offset="100%"
                stopColor={THEME.colors.ink}
                stopOpacity="0"
              />
            </RadialGradient>
            <RadialGradient id="spGlow" cx="50%" cy="50%" r="50%">
              <Stop
                offset="0%"
                stopColor={THEME.colors.accent}
                stopOpacity="0.55"
              />
              <Stop offset="55%" stopColor="#4B6919" stopOpacity="0.2" />
              <Stop
                offset="100%"
                stopColor={THEME.colors.ink}
                stopOpacity="0"
              />
            </RadialGradient>
          </Defs>
          <Ellipse
            cx="60%"
            cy="16%"
            rx="100%"
            ry="54%"
            fill="url(#spPrimary)"
          />
          <Ellipse cx="30%" cy="92%" rx="90%" ry="50%" fill="url(#spBottom)" />

          {/* Sparse drifting star field */}
          <G fill={THEME.colors.accent} fillOpacity="0.32">
            <Circle cx="14%" cy="24%" r="1.6" />
            <Circle cx="78%" cy="30%" r="1.2" />
            <Circle cx="60%" cy="12%" r="1.4" />
            <Circle cx="86%" cy="70%" r="1.1" />
            <Circle cx="22%" cy="82%" r="1.3" />
            <Circle cx="44%" cy="90%" r="1" />
            <Circle cx="92%" cy="44%" r="1.2" />
            <Circle cx="8%" cy="56%" r="1.1" />
          </G>
        </Svg>
      </View>

      {/* Logo mark */}
      <View className="items-center px-10">
        <View className="h-32 w-32 items-center justify-center">
          {/* Breathing glow */}
          <Animated.View style={glowStyle} className="absolute h-32 w-32">
            <Svg width="100%" height="100%" viewBox="0 0 128 128">
              <Circle cx="64" cy="64" r="64" fill="url(#spGlow)" />
            </Svg>
          </Animated.View>

          {/* Orbiting ring with particles */}
          <Animated.View
            style={[ringStyle, { width: 116, height: 116 }]}
            className="absolute items-center justify-center"
          >
            <Svg width="116" height="116" viewBox="0 0 116 116">
              <Circle
                cx="58"
                cy="58"
                r="54"
                stroke={THEME.colors.accent}
                strokeOpacity="0.24"
                strokeWidth="1.2"
                fill="none"
                strokeDasharray="4 7"
              />
              {ORBIT_DOTS.map(({ angle }, i) => {
                const rad = (angle * Math.PI) / 180;
                const cx = 58 + 54 * Math.cos(rad);
                const cy = 58 + 54 * Math.sin(rad);
                return (
                  <Circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r={i % 2 === 0 ? 2.6 : 1.8}
                    fill={THEME.colors.accent}
                    fillOpacity={i % 2 === 0 ? 0.9 : 0.6}
                  />
                );
              })}
            </Svg>
          </Animated.View>

          {/* Badge */}
          <Animated.View
            style={badgeStyle}
            className="h-20 w-20 rounded-full bg-surface2 border-[1.5px] border-accent/50 items-center justify-center"
          >
            <Ionicons name="language" size={38} color="#D7EB26" />
          </Animated.View>
        </View>
      </View>

      {/* Title + tagline pinned near the bottom */}
      <View className="absolute bottom-36 items-center px-10">
        <Animated.Text
          style={titleStyle}
          className="text-[27px] font-bold tracking-tight text-white"
        >
          Translater
        </Animated.Text>
        <Animated.Text
          style={taglineStyle}
          className="mt-1.5 text-sm text-muted"
        >
          Speak. Translate. Connect.
        </Animated.Text>
      </View>

      {/* Progress shimmer with soft glow */}
      <View className="absolute bottom-16 w-44 items-center">
        <Animated.View
          style={barStyle}
          className="h-1 rounded-full bg-accent"
        />
      </View>
    </Animated.View>
  );
}
