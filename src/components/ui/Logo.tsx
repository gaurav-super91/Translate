import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { THEME } from "../../constants/theme";

type LogoProps = {
  /** Side length of the rendered logo in points. */
  size?: number;
  /** Show the dashed orbiting ring around the badge (default true). */
  showRing?: boolean;
  /** Show a soft radial glow behind the badge (default true). */
  showGlow?: boolean;
  /** Accent color used for the mark (defaults to the app accent). */
  color?: string;
};

const ORBIT_DOTS = [
  { angle: 24, r: 2.6, o: 0.95 },
  { angle: 122, r: 1.8, o: 0.6 },
  { angle: 214, r: 2.2, o: 0.85 },
  { angle: 308, r: 1.6, o: 0.55 },
];

/**
 * Translater brand mark — a stylised tilted globe inside a rounded badge,
 * with a soft glow and an orbiting dashed ring of accent dots. Pure SVG, so
 * it renders crisp at any size. Matches the app's obsidian + lime identity.
 */
export function Logo({
  size = 96,
  showRing = true,
  showGlow = true,
  color = THEME.colors.accent,
}: LogoProps) {
  return (
    <View
      style={{ width: size, height: size }}
      accessibilityRole="image"
      accessibilityLabel="Translater logo"
    >
      <Svg width="100%" height="100%" viewBox="0 0 96 96">
        <Defs>
          <RadialGradient id="logoGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={color} stopOpacity="0.55" />
            <Stop offset="55%" stopColor="#4B6919" stopOpacity="0.22" />
            <Stop
              offset="100%"
              stopColor={THEME.colors.ink}
              stopOpacity="0"
            />
          </RadialGradient>
          <LinearGradient id="badgeGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#2C2E2D" />
            <Stop offset="100%" stopColor="#171918" />
          </LinearGradient>
        </Defs>

        {/* Soft glow behind the badge */}
        {showGlow && <Circle cx="48" cy="48" r="42" fill="url(#logoGlow)" />}

        {/* Orbiting dashed ring + accent dots */}
        {showRing && (
          <G>
            <Circle
              cx="48"
              cy="48"
              r="41"
              stroke={color}
              strokeOpacity="0.28"
              strokeWidth="1.1"
              fill="none"
              strokeDasharray="3.5 6.5"
            />
            {ORBIT_DOTS.map(({ angle, r, o }, i) => {
              const rad = (angle * Math.PI) / 180;
              const cx = 48 + 41 * Math.cos(rad);
              const cy = 48 + 41 * Math.sin(rad);
              return (
                <Circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={color}
                  fillOpacity={o}
                />
              );
            })}
          </G>
        )}

        {/* Badge */}
        <Circle
          cx="48"
          cy="48"
          r="33"
          fill="url(#badgeGrad)"
          stroke={color}
          strokeOpacity="0.5"
          strokeWidth="1.6"
        />

        {/* Tilted globe mark */}
        <G transform="rotate(18 48 48)">
          <Circle
            cx="48"
            cy="48"
            r="20"
            stroke={color}
            strokeWidth="2"
            fill="none"
          />
          {/* Meridian */}
          <Ellipse
            cx="48"
            cy="48"
            rx="9"
            ry="20"
            stroke={color}
            strokeOpacity="0.7"
            strokeWidth="1.4"
            fill="none"
          />
          {/* Equator */}
          <Ellipse
            cx="48"
            cy="48"
            rx="20"
            ry="7.5"
            stroke={color}
            strokeOpacity="0.7"
            strokeWidth="1.4"
            fill="none"
          />
          {/* Vertical meridian line */}
          <Line
            x1="48"
            y1="28"
            x2="48"
            y2="68"
            stroke={color}
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
          {/* Accent path dots hinting at "translation orbit */}
          <Circle cx="37" cy="38" r="2" fill={color} fillOpacity="1" />
          <Circle cx="59" cy="57" r="2.4" fill={color} fillOpacity="1" />
        </G>

        {/* Specular highlight on the badge */}
        <Circle
          cx="37"
          cy="31"
          r="8.5"
          fill={color}
          fillOpacity="0.08"
        />
      </Svg>
    </View>
  );
}
