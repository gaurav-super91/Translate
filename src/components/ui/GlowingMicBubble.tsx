import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { THEME } from "../../constants/theme";
import { triggerHaptic } from "../../utils/haptics";

type GlowingMicBubbleProps = {
  isListening: boolean;
  isTranscribing?: boolean;
  recordingSeconds?: number;
  languageName: string;
  liveTranscript?: string;
  notice?: string | null;
  onPress: () => void;
  className?: string;
};

/**
 * Richly animated glowing circular voice bubble with a rotating orbital ring,
 * floating bob, 3 staggered sonar ripples, and live equalizer bars.
 */
export function GlowingMicBubble({
  isListening,
  isTranscribing = false,
  recordingSeconds = 0,
  languageName,
  liveTranscript,
  notice,
  onPress,
  className = "",
}: GlowingMicBubbleProps) {
  const glowPulse = useSharedValue(1);
  const orbFloatY = useSharedValue(0);
  const orbScale = useSharedValue(1);
  const orbitDeg = useSharedValue(0);

  const ring1Scale = useSharedValue(1);
  const ring1Opacity = useSharedValue(0.45);
  const ring2Scale = useSharedValue(1);
  const ring2Opacity = useSharedValue(0.3);
  const ring3Scale = useSharedValue(1);
  const ring3Opacity = useSharedValue(0);

  const eq1 = useSharedValue(0.35);
  const eq2 = useSharedValue(0.6);
  const eq3 = useSharedValue(0.9);
  const eq4 = useSharedValue(0.5);
  const eq5 = useSharedValue(0.4);

  useEffect(() => {
    const sine = Easing.inOut(Easing.sin);

    // Continuous smooth orbital rotation (faster while listening)
    orbitDeg.value = 0;
    orbitDeg.value = withRepeat(
      withTiming(360, {
        duration: isListening ? 2200 : 6500,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    if (isListening) {
      orbFloatY.value = withTiming(0, { duration: 200 });
      orbScale.value = withRepeat(
        withSequence(
          withTiming(1.09, { duration: 480, easing: sine }),
          withTiming(0.96, { duration: 480, easing: sine })
        ),
        -1,
        true
      );
      glowPulse.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 550, easing: sine }),
          withTiming(0.98, { duration: 550, easing: sine })
        ),
        -1,
        true
      );

      // 3 staggered Volt sonar rings
      ring1Scale.value = 1;
      ring1Opacity.value = 0.72;
      ring1Scale.value = withRepeat(
        withTiming(1.92, { duration: 1400, easing: Easing.out(Easing.cubic) }),
        -1,
        false
      );
      ring1Opacity.value = withRepeat(
        withTiming(0, { duration: 1400, easing: Easing.out(Easing.cubic) }),
        -1,
        false
      );

      ring2Scale.value = 1;
      ring2Opacity.value = 0.6;
      ring2Scale.value = withDelay(
        460,
        withRepeat(
          withTiming(1.92, { duration: 1400, easing: Easing.out(Easing.cubic) }),
          -1,
          false
        )
      );
      ring2Opacity.value = withDelay(
        460,
        withRepeat(
          withTiming(0, { duration: 1400, easing: Easing.out(Easing.cubic) }),
          -1,
          false
        )
      );

      ring3Scale.value = 1;
      ring3Opacity.value = 0.5;
      ring3Scale.value = withDelay(
        920,
        withRepeat(
          withTiming(1.92, { duration: 1400, easing: Easing.out(Easing.cubic) }),
          -1,
          false
        )
      );
      ring3Opacity.value = withDelay(
        920,
        withRepeat(
          withTiming(0, { duration: 1400, easing: Easing.out(Easing.cubic) }),
          -1,
          false
        )
      );

      // Equalizer bars
      eq1.value = withRepeat(
        withSequence(withTiming(1, { duration: 260 }), withTiming(0.3, { duration: 260 })),
        -1,
        true
      );
      eq2.value = withRepeat(
        withSequence(withTiming(0.35, { duration: 220 }), withTiming(1, { duration: 240 })),
        -1,
        true
      );
      eq3.value = withRepeat(
        withSequence(withTiming(1, { duration: 200 }), withTiming(0.4, { duration: 220 })),
        -1,
        true
      );
      eq4.value = withRepeat(
        withSequence(withTiming(0.3, { duration: 250 }), withTiming(0.95, { duration: 250 })),
        -1,
        true
      );
      eq5.value = withRepeat(
        withSequence(withTiming(0.85, { duration: 280 }), withTiming(0.25, { duration: 280 })),
        -1,
        true
      );
    } else {
      // Weightless floating bob + dual alternating breathing rings
      orbFloatY.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 1600, easing: sine }),
          withTiming(4, { duration: 1600, easing: sine })
        ),
        -1,
        true
      );
      orbScale.value = withRepeat(
        withSequence(
          withTiming(1.04, { duration: 1500, easing: sine }),
          withTiming(0.98, { duration: 1500, easing: sine })
        ),
        -1,
        true
      );
      glowPulse.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 1700, easing: sine }),
          withTiming(0.98, { duration: 1700, easing: sine })
        ),
        -1,
        true
      );

      ring1Scale.value = withRepeat(
        withSequence(
          withTiming(1.32, { duration: 1800, easing: sine }),
          withTiming(1, { duration: 1800, easing: sine })
        ),
        -1,
        true
      );
      ring1Opacity.value = withRepeat(
        withSequence(
          withTiming(0.38, { duration: 1800, easing: sine }),
          withTiming(0.12, { duration: 1800, easing: sine })
        ),
        -1,
        true
      );

      ring2Scale.value = withDelay(
        900,
        withRepeat(
          withSequence(
            withTiming(1.48, { duration: 1800, easing: sine }),
            withTiming(1.05, { duration: 1800, easing: sine })
          ),
          -1,
          true
        )
      );
      ring2Opacity.value = withDelay(
        900,
        withRepeat(
          withSequence(
            withTiming(0.24, { duration: 1800, easing: sine }),
            withTiming(0.05, { duration: 1800, easing: sine })
          ),
          -1,
          true
        )
      );

      ring3Scale.value = withTiming(1, { duration: 250 });
      ring3Opacity.value = withTiming(0, { duration: 250 });
    }
  }, [
    eq1,
    eq2,
    eq3,
    eq4,
    eq5,
    glowPulse,
    isListening,
    orbFloatY,
    orbScale,
    orbitDeg,
    ring1Opacity,
    ring1Scale,
    ring2Opacity,
    ring2Scale,
    ring3Opacity,
    ring3Scale,
  ]);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: orbFloatY.value }, { scale: glowPulse.value }],
  }));

  const orbMotionStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: orbFloatY.value }, { scale: orbScale.value }],
  }));

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: orbFloatY.value },
      { rotate: `${orbitDeg.value}deg` },
    ],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ translateY: orbFloatY.value }, { scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ translateY: orbFloatY.value }, { scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));

  const ring3Style = useAnimatedStyle(() => ({
    transform: [{ translateY: orbFloatY.value }, { scale: ring3Scale.value }],
    opacity: ring3Opacity.value,
  }));

  const eq1Style = useAnimatedStyle(() => ({ transform: [{ scaleY: eq1.value }] }));
  const eq2Style = useAnimatedStyle(() => ({ transform: [{ scaleY: eq2.value }] }));
  const eq3Style = useAnimatedStyle(() => ({ transform: [{ scaleY: eq3.value }] }));
  const eq4Style = useAnimatedStyle(() => ({ transform: [{ scaleY: eq4.value }] }));
  const eq5Style = useAnimatedStyle(() => ({ transform: [{ scaleY: eq5.value }] }));

  const handlePress = () => {
    triggerHaptic(isListening ? "medium" : "heavy");
    onPress();
  };

  const formattedDuration = `0:${String(recordingSeconds).padStart(2, "0")}`;

  return (
    <View className={`items-center justify-center py-2 ${className}`}>
      <View className="h-40 w-40 items-center justify-center">
        {/* Non-interactive animated glow, orbital ring & sonar ripples */}
        <View
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center"
        >
          <Animated.View
            style={[glowStyle, { position: "absolute", width: 164, height: 164 }]}
          >
            <Svg width="164" height="164" viewBox="0 0 164 164">
              <Defs>
                <RadialGradient id="micAura" cx="50%" cy="50%" r="50%">
                  <Stop
                    offset="0%"
                    stopColor={THEME.colors.accent}
                    stopOpacity={isListening ? "0.75" : "0.42"}
                  />
                  <Stop
                    offset="55%"
                    stopColor="#6D9B1E"
                    stopOpacity={isListening ? "0.28" : "0.14"}
                  />
                  <Stop
                    offset="100%"
                    stopColor={THEME.colors.ink}
                    stopOpacity="0"
                  />
                </RadialGradient>
              </Defs>
              <Circle cx="82" cy="82" r="82" fill="url(#micAura)" />
            </Svg>
          </Animated.View>

          <Animated.View
            style={ring1Style}
            className="absolute h-24 w-24 rounded-full border-2 border-accent"
          />
          <Animated.View
            style={ring2Style}
            className="absolute h-24 w-24 rounded-full border border-accent"
          />
          <Animated.View
            style={ring3Style}
            className="absolute h-24 w-24 rounded-full border border-accent/80"
          />

          {/* Rotating Volt orbital shimmer ring */}
          <Animated.View
            style={[orbitStyle, { position: "absolute", width: 112, height: 112 }]}
          >
            <Svg width="112" height="112" viewBox="0 0 112 112">
              <Defs>
                <LinearGradient id="orbitStroke" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0%" stopColor={THEME.colors.accent} stopOpacity="1" />
                  <Stop offset="45%" stopColor={THEME.colors.accent} stopOpacity="0.15" />
                  <Stop offset="100%" stopColor={THEME.colors.accent} stopOpacity="0" />
                </LinearGradient>
              </Defs>
              <Circle
                cx="56"
                cy="56"
                r="52"
                fill="none"
                stroke="url(#orbitStroke)"
                strokeWidth="2.5"
                strokeDasharray="110 220"
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>
        </View>

        {/* Interactive Floating Circular Bubble */}
        <Animated.View style={orbMotionStyle}>
          <Pressable
            onPress={handlePress}
            hitSlop={12}
            disabled={isTranscribing}
            accessibilityRole="button"
            accessibilityLabel={
              isListening
                ? "Stop listening and translate"
                : `Tap to speak in ${languageName}`
            }
            className={`h-24 w-24 rounded-full items-center justify-center border ${
              isListening
                ? "bg-accent border-white/50"
                : "bg-white/[0.10] border-accent/60"
            }`}
          >
            <View
              className={`h-[74px] w-[74px] rounded-full items-center justify-center ${
                isListening
                  ? "bg-accent"
                  : "bg-ink/90 border border-white/[0.12]"
              }`}
            >
              <Ionicons
                name={isListening ? "stop" : "mic"}
                size={isListening ? 26 : 30}
                color={isListening ? "#0D0F0E" : "#D7EB26"}
              />
            </View>
          </Pressable>
        </Animated.View>
      </View>

      {isListening ? (
        <View className="flex-row items-center justify-center gap-1 h-5 mb-1.5">
          {[eq1Style, eq2Style, eq3Style, eq4Style, eq5Style].map((style, idx) => (
            <Animated.View
              key={idx}
              style={style}
              className="w-1 h-4 rounded-full bg-accent"
            />
          ))}
        </View>
      ) : null}

      <Text className="text-[13px] font-semibold text-white">
        {isTranscribing
          ? "Transcribing speech…"
          : isListening
          ? recordingSeconds > 0
            ? `Listening (${formattedDuration})… Tap to stop`
            : "Listening… Tap to translate"
          : `Tap bubble to speak (${languageName})`}
      </Text>

      {isListening && liveTranscript ? (
        <Text
          numberOfLines={2}
          className="mt-1.5 text-xs text-accent text-center px-6"
        >
          “{liveTranscript}”
        </Text>
      ) : notice ? (
        <Text className="mt-1.5 text-xs text-muted text-center px-6">
          {notice}
        </Text>
      ) : null}
    </View>
  );
}
