import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, RadialGradient, Circle, Stop } from "react-native-svg";
import { THEME } from "../../constants/theme";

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
 * Animated glowing circular voice bubble that invites users to tap,
 * expands into pulsing Volt sonar rings while listening, and triggers translation.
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
  const ring1Scale = useSharedValue(1);
  const ring1Opacity = useSharedValue(0.45);
  const ring2Scale = useSharedValue(1);
  const ring2Opacity = useSharedValue(0.3);

  useEffect(() => {
    if (isListening) {
      glowPulse.value = withRepeat(
        withSequence(
          withTiming(1.14, { duration: 650, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.98, { duration: 650, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );

      ring1Scale.value = 1;
      ring1Opacity.value = 0.65;
      ring1Scale.value = withRepeat(
        withTiming(1.75, { duration: 1300, easing: Easing.out(Easing.cubic) }),
        -1,
        false
      );
      ring1Opacity.value = withRepeat(
        withTiming(0, { duration: 1300, easing: Easing.out(Easing.cubic) }),
        -1,
        false
      );

      ring2Scale.value = 1;
      ring2Opacity.value = 0.5;
      ring2Scale.value = withDelay(
        450,
        withRepeat(
          withTiming(1.75, { duration: 1300, easing: Easing.out(Easing.cubic) }),
          -1,
          false
        )
      );
      ring2Opacity.value = withDelay(
        450,
        withRepeat(
          withTiming(0, { duration: 1300, easing: Easing.out(Easing.cubic) }),
          -1,
          false
        )
      );
    } else {
      // Gentle idle breathing glow so users immediately notice it's interactive
      glowPulse.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      ring1Scale.value = withRepeat(
        withSequence(
          withTiming(1.22, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      ring1Opacity.value = withRepeat(
        withSequence(
          withTiming(0.32, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.14, { duration: 1800, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      ring2Scale.value = withTiming(1, { duration: 300 });
      ring2Opacity.value = withTiming(0, { duration: 300 });
    }
  }, [isListening, glowPulse, ring1Opacity, ring1Scale, ring2Opacity, ring2Scale]);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowPulse.value }],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(
        isListening
          ? Haptics.ImpactFeedbackStyle.Light
          : Haptics.ImpactFeedbackStyle.Medium
      ).catch(() => {});
    }
    onPress();
  };

  const formattedDuration = `0:${String(recordingSeconds).padStart(2, "0")}`;

  return (
    <View className={`items-center justify-center py-3 ${className}`}>
      <View className="h-36 w-36 items-center justify-center">
        {/* Non-interactive animated glow & sonar rings */}
        <View
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center"
        >
          <Animated.View
            style={[glowStyle, { position: "absolute", width: 152, height: 152 }]}
          >
            <Svg width="152" height="152" viewBox="0 0 152 152">
              <Defs>
                <RadialGradient id="micAura" cx="50%" cy="50%" r="50%">
                  <Stop
                    offset="0%"
                    stopColor={THEME.colors.accent}
                    stopOpacity={isListening ? "0.65" : "0.35"}
                  />
                  <Stop
                    offset="55%"
                    stopColor="#6D9B1E"
                    stopOpacity={isListening ? "0.24" : "0.12"}
                  />
                  <Stop
                    offset="100%"
                    stopColor={THEME.colors.ink}
                    stopOpacity="0"
                  />
                </RadialGradient>
              </Defs>
              <Circle cx="76" cy="76" r="76" fill="url(#micAura)" />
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
        </View>

        {/* Interactive Circular Bubble */}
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
              ? "bg-accent border-white/40"
              : "bg-white/[0.10] border-accent/60"
          }`}
        >
          <View
            className={`h-[74px] w-[74px] rounded-full items-center justify-center ${
              isListening
                ? "bg-accent"
                : "bg-ink/90 border border-white/[0.10]"
            }`}
          >
            <Ionicons
              name={isListening ? "stop" : "mic"}
              size={isListening ? 26 : 30}
              color={isListening ? "#0D0F0E" : "#D7EB26"}
            />
          </View>
        </Pressable>
      </View>

      <Text className="mt-1 text-[13px] font-semibold text-white">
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
