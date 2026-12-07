import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { AuthUser } from "../context/AppPreferencesContext";

type TranslatorHeaderProps = {
  user: AuthUser | null;
  onOpenOnboarding: () => void;
  onLogout: () => void;
};

export function TranslatorHeader({
  user,
  onOpenOnboarding,
  onLogout,
}: TranslatorHeaderProps) {
  const initial = user?.name?.trim().charAt(0).toUpperCase() || "G";

  return (
    <View className="flex-row items-center justify-between px-5 pt-3 pb-3">
      <View className="flex-row items-center">
        <View className="h-10 w-10 items-center justify-center rounded-2xl bg-accent">
          <Ionicons name="language" size={20} color="#0D0F0E" />
        </View>
        <View className="ml-3">
          <Text className="text-[22px] font-extrabold tracking-tight text-white">
            <Text className="text-white">Trans</Text>
            <Text className="text-accent">later</Text>
          </Text>
          <Text className="text-[11px] text-muted -mt-0.5">
            Instant Voice Translator
          </Text>
        </View>
      </View>

      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={onOpenOnboarding}
          accessibilityLabel="Replay onboarding"
          className="h-10 w-10 items-center justify-center rounded-full bg-surface2 border border-line"
        >
          <Ionicons name="sparkles-outline" size={18} color="#D7EB26" />
        </Pressable>

        <Pressable
          onPress={onLogout}
          accessibilityLabel="Sign out"
          className="flex-row items-center rounded-full bg-glass border border-line pl-1.5 pr-3 py-1.5"
        >
          <View className="h-7 w-7 rounded-full bg-accent/20 border border-accent/50 items-center justify-center">
            <Text className="text-xs font-bold text-accent">{initial}</Text>
          </View>
          <Ionicons
            name="log-out-outline"
            size={15}
            color="rgba(255,255,255,0.7)"
            style={{ marginLeft: 6 }}
          />
        </Pressable>
      </View>
    </View>
  );
}
