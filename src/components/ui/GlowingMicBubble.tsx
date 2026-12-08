import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { THEME } from "../../constants/theme";
import { triggerHaptic } from "../../utils/haptics";

const AnimatedPath = Animated.createAnimatedComponent(Path);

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

type RingSpec = {
  baseRadius: number;
  amp1: number;
  amp2: number;
  lobes1: number;
  lobes2: number;
  phaseOffset: number;
  speedMul: number;
  tiltX: number;
  tiltY: number;
  stroke: string;
  opacity: number;
  strokeWidth: number;
  dash: string;
};

const ORB_SIZE = 184;
const CENTER = ORB_SIZE / 2;

const MESH_RINGS: RingSpec[] = [
  // Outer ethereal Volt-Lime edge
  { baseRadius: 68, amp1: 6.2, amp2: 3.4, lobes1: 5, lobes2: 3, phaseOffset: 0.0, speedMul: 1, tiltX: 1.0, tiltY: 0.94, stroke: "url(#meshLimeTeal)", opacity: 0.85, strokeWidth: 1.25, dash: "1.2 3.2" },
  { baseRadius: 65, amp1: 5.8, amp2: 3.1, lobes1: 6, lobes2: 4, phaseOffset: 0.55, speedMul: -1, tiltX: 0.96, tiltY: 1.0, stroke: "url(#meshLimeTeal)", opacity: 0.78, strokeWidth: 1.15, dash: "1.1 3.0" },
  { baseRadius: 62, amp1: 5.5, amp2: 2.9, lobes1: 5, lobes2: 3, phaseOffset: 1.1, speedMul: 1, tiltX: 1.0, tiltY: 0.92, stroke: "url(#meshEmeraldVolt)", opacity: 0.75, strokeWidth: 1.2, dash: "1.2 2.9" },
  { baseRadius: 59, amp1: 5.2, amp2: 2.8, lobes1: 7, lobes2: 4, phaseOffset: 1.65, speedMul: -1, tiltX: 0.93, tiltY: 0.99, stroke: "url(#meshEmeraldVolt)", opacity: 0.72, strokeWidth: 1.1, dash: "1.1 2.8" },
  // Dense mid woven particle shell
  { baseRadius: 56, amp1: 5.0, amp2: 2.5, lobes1: 6, lobes2: 3, phaseOffset: 2.2, speedMul: 1, tiltX: 0.98, tiltY: 0.91, stroke: "url(#meshLimeTeal)", opacity: 0.78, strokeWidth: 1.2, dash: "1.1 2.6" },
  { baseRadius: 53, amp1: 4.6, amp2: 2.4, lobes1: 5, lobes2: 4, phaseOffset: 2.8, speedMul: -1, tiltX: 0.92, tiltY: 0.98, stroke: "url(#meshEmeraldVolt)", opacity: 0.72, strokeWidth: 1.15, dash: "1.0 2.6" },
  { baseRadius: 50, amp1: 4.4, amp2: 2.2, lobes1: 7, lobes2: 3, phaseOffset: 3.35, speedMul: 1, tiltX: 0.99, tiltY: 0.93, stroke: "url(#meshVoltBright)", opacity: 0.68, strokeWidth: 1.15, dash: "1.1 2.7" },
  { baseRadius: 47, amp1: 4.0, amp2: 2.0, lobes1: 6, lobes2: 4, phaseOffset: 3.9, speedMul: -1, tiltX: 0.94, tiltY: 0.99, stroke: "url(#meshLimeTeal)", opacity: 0.62, strokeWidth: 1.1, dash: "1.0 2.8" },
  // Inner soft fading horizon
  { baseRadius: 44, amp1: 3.6, amp2: 1.8, lobes1: 5, lobes2: 3, phaseOffset: 4.5, speedMul: 1, tiltX: 0.97, tiltY: 0.92, stroke: "url(#meshVoltBright)", opacity: 0.56, strokeWidth: 1.1, dash: "1.0 3.0" },
  { baseRadius: 41, amp1: 3.2, amp2: 1.6, lobes1: 6, lobes2: 4, phaseOffset: 5.1, speedMul: -1, tiltX: 0.93, tiltY: 0.97, stroke: "#8CE06B", opacity: 0.44, strokeWidth: 1.0, dash: "1.0 3.2" },
  { baseRadius: 38, amp1: 2.6, amp2: 1.3, lobes1: 5, lobes2: 3, phaseOffset: 5.7, speedMul: 1, tiltX: 0.98, tiltY: 0.95, stroke: "#D7EB26", opacity: 0.32, strokeWidth: 0.95, dash: "0.9 3.4" },
];

/**
 * Generates a morphing organic closed spline on the Reanimated UI thread.
 */
function computeMorphingWavePath(
  phase: number,
  energy: number,
  spec: RingSpec
): string {
  "worklet";
  const segments = 60;
  const p = phase * spec.speedMul + spec.phaseOffset;
  const ampScale = 0.85 + energy * 0.45;
  const radScale = 0.97 + energy * 0.08;

  let firstX = 0;
  let firstY = 0;
  let prevX = 0;
  let prevY = 0;
  let firstMidX = 0;
  let firstMidY = 0;
  let d = "";

  for (let i = 0; i <= segments; i++) {
    const idx = i % segments;
    const angle = (idx / segments) * 6.28318530718;
    const wave =
      Math.sin(angle * spec.lobes1 + p) * spec.amp1 * ampScale +
      Math.cos(angle * spec.lobes2 - p * 1.35) * spec.amp2 * ampScale;
    const r = spec.baseRadius * radScale + wave;
    const x = CENTER + Math.cos(angle) * r * spec.tiltX;
    const y = CENTER + Math.sin(angle) * r * spec.tiltY;

    if (i === 0) {
      firstX = x;
      firstY = y;
      prevX = x;
      prevY = y;
    } else {
      const midX = (prevX + x) * 0.5;
      const midY = (prevY + y) * 0.5;
      if (i === 1) {
        firstMidX = midX;
        firstMidY = midY;
        d = `M ${midX.toFixed(1)} ${midY.toFixed(1)}`;
      } else {
        d += ` Q ${prevX.toFixed(1)} ${prevY.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
      }
      prevX = x;
      prevY = y;
    }
  }

  d += ` Q ${firstX.toFixed(1)} ${firstY.toFixed(1)} ${firstMidX.toFixed(1)} ${firstMidY.toFixed(1)} Z`;
  return d;
}

function MorphingMeshRing({
  spec,
  phase,
  energy,
  isListening,
}: {
  spec: RingSpec;
  phase: SharedValue<number>;
  energy: SharedValue<number>;
  isListening: boolean;
}) {
  const animatedProps = useAnimatedProps(() => {
    return {
      d: computeMorphingWavePath(phase.value, energy.value, spec),
    };
  });

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      fill="none"
      stroke={spec.stroke}
      strokeWidth={spec.strokeWidth}
      strokeDasharray={spec.dash}
      strokeLinecap="round"
      strokeOpacity={isListening ? Math.min(1, spec.opacity + 0.14) : spec.opacity}
    />
  );
}

/**
 * Animated floating dotted particle-mesh voice orb whose wave contours
 * organically undulate and morph on the UI thread in Translater theme colors.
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
  const floatY = useSharedValue(0);
  const auraPulse = useSharedValue(1);
  const phase = useSharedValue(0);
  const energy = useSharedValue(0.25);

  const bar1 = useSharedValue(0.45);
  const bar2 = useSharedValue(0.75);
  const bar3 = useSharedValue(1);
  const bar4 = useSharedValue(0.85);
  const bar5 = useSharedValue(0.6);
  const bar6 = useSharedValue(0.4);

  useEffect(() => {
    const sine = Easing.inOut(Easing.sin);

    // Continuous organic wave phase progression (morphs lobes fluidly)
    phase.value = 0;
    phase.value = withRepeat(
      withTiming(Math.PI * 2, {
        duration: isListening ? 3200 : 7600,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    // Weightless vertical float
    floatY.value = withRepeat(
      withSequence(
        withTiming(isListening ? -3 : -6, {
          duration: isListening ? 950 : 2100,
          easing: sine,
        }),
        withTiming(isListening ? 3 : 5, {
          duration: isListening ? 950 : 2100,
          easing: sine,
        })
      ),
      -1,
      true
    );

    if (isListening) {
      energy.value = withRepeat(
        withSequence(
          withTiming(1.0, { duration: 480, easing: sine }),
          withTiming(0.55, { duration: 480, easing: sine })
        ),
        -1,
        true
      );
      auraPulse.value = withRepeat(
        withSequence(
          withTiming(1.14, { duration: 520, easing: sine }),
          withTiming(0.96, { duration: 520, easing: sine })
        ),
        -1,
        true
      );

      bar1.value = withRepeat(
        withSequence(withTiming(1, { duration: 240 }), withTiming(0.3, { duration: 240 })),
        -1,
        true
      );
      bar2.value = withRepeat(
        withSequence(withTiming(0.35, { duration: 210 }), withTiming(1, { duration: 230 })),
        -1,
        true
      );
      bar3.value = withRepeat(
        withSequence(withTiming(1, { duration: 190 }), withTiming(0.45, { duration: 210 })),
        -1,
        true
      );
      bar4.value = withRepeat(
        withSequence(withTiming(0.4, { duration: 220 }), withTiming(1, { duration: 220 })),
        -1,
        true
      );
      bar5.value = withRepeat(
        withSequence(withTiming(0.95, { duration: 250 }), withTiming(0.3, { duration: 250 })),
        -1,
        true
      );
      bar6.value = withRepeat(
        withSequence(withTiming(0.35, { duration: 270 }), withTiming(0.9, { duration: 260 })),
        -1,
        true
      );
    } else {
      energy.value = withRepeat(
        withSequence(
          withTiming(0.35, { duration: 2000, easing: sine }),
          withTiming(0.12, { duration: 2000, easing: sine })
        ),
        -1,
        true
      );
      auraPulse.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 2100, easing: sine }),
          withTiming(0.96, { duration: 2100, easing: sine })
        ),
        -1,
        true
      );

      bar1.value = withRepeat(
        withSequence(withTiming(0.6, { duration: 1200, easing: sine }), withTiming(0.35, { duration: 1200, easing: sine })),
        -1,
        true
      );
      bar2.value = withRepeat(
        withSequence(withTiming(0.85, { duration: 1100, easing: sine }), withTiming(0.55, { duration: 1100, easing: sine })),
        -1,
        true
      );
      bar3.value = withRepeat(
        withSequence(withTiming(1, { duration: 1000, easing: sine }), withTiming(0.72, { duration: 1000, easing: sine })),
        -1,
        true
      );
      bar4.value = withRepeat(
        withSequence(withTiming(0.92, { duration: 1050, easing: sine }), withTiming(0.65, { duration: 1050, easing: sine })),
        -1,
        true
      );
      bar5.value = withRepeat(
        withSequence(withTiming(0.75, { duration: 1150, easing: sine }), withTiming(0.45, { duration: 1150, easing: sine })),
        -1,
        true
      );
      bar6.value = withRepeat(
        withSequence(withTiming(0.55, { duration: 1250, easing: sine }), withTiming(0.3, { duration: 1250, easing: sine })),
        -1,
        true
      );
    }
  }, [
    auraPulse,
    bar1,
    bar2,
    bar3,
    bar4,
    bar5,
    bar6,
    energy,
    floatY,
    isListening,
    phase,
  ]);

  const floatingContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const auraStyle = useAnimatedStyle(() => ({
    transform: [{ scale: auraPulse.value }],
  }));

  const bar1Style = useAnimatedStyle(() => ({ transform: [{ scaleY: bar1.value }] }));
  const bar2Style = useAnimatedStyle(() => ({ transform: [{ scaleY: bar2.value }] }));
  const bar3Style = useAnimatedStyle(() => ({ transform: [{ scaleY: bar3.value }] }));
  const bar4Style = useAnimatedStyle(() => ({ transform: [{ scaleY: bar4.value }] }));
  const bar5Style = useAnimatedStyle(() => ({ transform: [{ scaleY: bar5.value }] }));
  const bar6Style = useAnimatedStyle(() => ({ transform: [{ scaleY: bar6.value }] }));

  const handlePress = () => {
    triggerHaptic(isListening ? "medium" : "heavy");
    onPress();
  };

  const formattedDuration = `0:${String(recordingSeconds).padStart(2, "0")}`;
  const barColorClass = isListening ? "bg-accent" : "bg-white";

  return (
    <View className={`items-center justify-center py-2 ${className}`}>
      <Animated.View style={floatingContainerStyle}>
        <Pressable
          onPress={handlePress}
          hitSlop={10}
          disabled={isTranscribing}
          accessibilityRole="button"
          accessibilityLabel={
            isListening
              ? "Stop listening and translate"
              : `Tap to speak in ${languageName}`
          }
          style={{ width: ORB_SIZE, height: ORB_SIZE }}
          className="items-center justify-center"
        >
          {/* Ambient radial glow backdrop */}
          <Animated.View
            pointerEvents="none"
            style={[auraStyle, { position: "absolute", width: ORB_SIZE, height: ORB_SIZE }]}
          >
            <Svg width={ORB_SIZE} height={ORB_SIZE} viewBox={`0 0 ${ORB_SIZE} ${ORB_SIZE}`}>
              <Defs>
                <RadialGradient id="orbGlow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor={THEME.colors.ink} stopOpacity="0.92" />
                  <Stop
                    offset="46%"
                    stopColor="#2D6A4F"
                    stopOpacity={isListening ? "0.42" : "0.26"}
                  />
                  <Stop
                    offset="72%"
                    stopColor={THEME.colors.accent}
                    stopOpacity={isListening ? "0.28" : "0.14"}
                  />
                  <Stop offset="100%" stopColor={THEME.colors.ink} stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Circle cx={CENTER} cy={CENTER} r={CENTER} fill="url(#orbGlow)" />
            </Svg>
          </Animated.View>

          {/* Morphing Dotted Particle Mesh */}
          <View
            pointerEvents="none"
            style={{ position: "absolute", width: ORB_SIZE, height: ORB_SIZE }}
          >
            <Svg width={ORB_SIZE} height={ORB_SIZE} viewBox={`0 0 ${ORB_SIZE} ${ORB_SIZE}`}>
              <Defs>
                <LinearGradient id="meshLimeTeal" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0%" stopColor="#D7EB26" stopOpacity="1" />
                  <Stop offset="55%" stopColor="#3B9E6E" stopOpacity="0.9" />
                  <Stop offset="100%" stopColor="#1C6B5E" stopOpacity="0.85" />
                </LinearGradient>
                <LinearGradient id="meshEmeraldVolt" x1="1" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#A8E635" stopOpacity="0.95" />
                  <Stop offset="50%" stopColor="#2D6A4F" stopOpacity="0.9" />
                  <Stop offset="100%" stopColor="#D7EB26" stopOpacity="0.85" />
                </LinearGradient>
                <LinearGradient id="meshVoltBright" x1="0" y1="1" x2="1" y2="0">
                  <Stop offset="0%" stopColor="#1C6B5E" stopOpacity="0.85" />
                  <Stop offset="50%" stopColor="#D7EB26" stopOpacity="1" />
                  <Stop offset="100%" stopColor="#7AE582" stopOpacity="0.9" />
                </LinearGradient>
              </Defs>
              {MESH_RINGS.map((spec, idx) => (
                <MorphingMeshRing
                  key={idx}
                  spec={spec}
                  phase={phase}
                  energy={energy}
                  isListening={isListening}
                />
              ))}
            </Svg>
          </View>

          {/* Centered Glowing Soundwave Bars */}
          <View
            pointerEvents="none"
            className="items-center justify-center flex-row gap-[3.5px]"
          >
            <Animated.View
              style={bar1Style}
              className={`w-[3px] h-4 rounded-full ${barColorClass}`}
            />
            <Animated.View
              style={bar2Style}
              className={`w-[3px] h-6 rounded-full ${barColorClass}`}
            />
            <Animated.View
              style={bar3Style}
              className={`w-[3px] h-8 rounded-full ${barColorClass}`}
            />
            <Animated.View
              style={bar4Style}
              className={`w-[3px] h-7 rounded-full ${barColorClass}`}
            />
            <Animated.View
              style={bar5Style}
              className={`w-[3px] h-5 rounded-full ${barColorClass}`}
            />
            <Animated.View
              style={bar6Style}
              className={`w-[3px] h-3.5 rounded-full ${barColorClass}`}
            />
          </View>
        </Pressable>
      </Animated.View>

      <Text className="text-[13px] font-semibold text-white">
        {isTranscribing
          ? "Transcribing speech…"
          : isListening
          ? recordingSeconds > 0
            ? `Listening (${formattedDuration})… Tap to stop`
            : "Listening… Tap to translate"
          : `Tap orb to speak (${languageName})`}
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
