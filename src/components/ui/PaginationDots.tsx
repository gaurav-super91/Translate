import { View } from "react-native";

type PaginationDotsProps = {
  total: number;
  activeIndex: number;
  className?: string;
};

/**
 * Minimal step indicator with Volt lime active dot and muted inactive dots.
 */
export function PaginationDots({
  total,
  activeIndex,
  className = "",
}: PaginationDotsProps) {
  return (
    <View className={`flex-row items-center justify-center gap-2 ${className}`}>
      {Array.from({ length: total }).map((_, index) => {
        const isActive = index === activeIndex;
        return (
          <View
            key={index}
            className={`h-1.5 rounded-full ${
              isActive ? "w-5 bg-accent" : "w-1.5 bg-white/20"
            }`}
          />
        );
      })}
    </View>
  );
}
