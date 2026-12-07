import * as Haptics from "expo-haptics";
import { Platform, Vibration } from "react-native";

export type HapticKind = "light" | "medium" | "heavy" | "selection" | "success";

const ANDROID_DURATION_MS: Record<HapticKind, number> = {
  light: 12,
  selection: 14,
  medium: 20,
  heavy: 32,
  success: 28,
};

/**
 * Triggers reliable tactile vibration across Android, iOS, and supported browsers.
 * Uses direct Vibration on Android so feedback works even when system touch-haptics are off.
 */
export function triggerHaptic(kind: HapticKind = "medium") {
  if (Platform.OS === "web") {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(ANDROID_DURATION_MS[kind]);
    }
    return;
  }

  if (Platform.OS === "android") {
    Vibration.vibrate(ANDROID_DURATION_MS[kind]);
    return;
  }

  const runIos = async () => {
    try {
      if (kind === "selection") {
        await Haptics.selectionAsync();
      } else if (kind === "success") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (kind === "light") {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (kind === "heavy") {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch {
      Vibration.vibrate(ANDROID_DURATION_MS[kind]);
    }
  };

  void runIos();
}
