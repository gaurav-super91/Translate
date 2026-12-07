import type { ReactNode } from "react";
import { View, type ViewProps } from "react-native";

type GlassCardVariant = "default" | "elevated" | "solid" | "accent";

type GlassCardProps = ViewProps & {
  children: ReactNode;
  variant?: GlassCardVariant;
  className?: string;
};

const VARIANT_CLASSES: Record<GlassCardVariant, string> = {
  default: "bg-glass border border-line",
  elevated: "bg-glass-strong border border-line-strong",
  solid: "bg-surface border border-line",
  accent: "bg-accent/10 border border-accent/40",
};

/**
 * Translucent dark glass container with hairline border and generous rounded corners.
 */
export function GlassCard({
  children,
  variant = "default",
  className = "",
  ...rest
}: GlassCardProps) {
  return (
    <View
      className={`rounded-3xl ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </View>
  );
}
