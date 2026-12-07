import * as Haptics from "expo-haptics";
import { Platform, Vibration } from "react-native";

export type HapticKind = "light" | "medium" | "heavy" | "selection" | "success";

/**
 * Triggers crisp tactile feedback across iOS, Android, and supported web browsers.
 */
export function triggerHaptic(kind: HapticKind = "medium") {
  if (Platform.OS === "web") {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(kind === "heavy" ? 28 : 14);
    }
    return;
  }

  const run = async () => {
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
      Vibration.vibrate(kind === "heavy" ? 25 : 12);
    }
  };

  void run();
}
