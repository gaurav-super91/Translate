import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { AmbientScreen } from "../components/ui/AmbientScreen";
import { Button } from "../components/ui/Button";
import { GlassCard } from "../components/ui/GlassCard";
import { useAppPreferences } from "../context/AppPreferencesContext";
import { triggerHaptic } from "../utils/haptics";

type LoginState = {
  mode: "signin" | "signup";
  name: string;
  email: string;
  password: string;
  showPassword: boolean;
  error: string | null;
};

export default function LoginScreen() {
  const { login } = useAppPreferences();

  const [state, setState] = useState<LoginState>({
    mode: "signin",
    name: "",
    email: "",
    password: "",
    showPassword: false,
    error: null,
  });

  const updateState = (updates: Partial<LoginState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const handleSubmit = () => {
    const email = state.email.trim();
    const password = state.password;
    const name = state.name.trim();

    if (state.mode === "signup" && name.length < 2) {
      updateState({ error: "Please enter your name." });
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      updateState({ error: "Enter a valid email address." });
      return;
    }

    if (password.length < 4) {
      updateState({ error: "Password must be at least 4 characters." });
      return;
    }

    const displayName =
      name || email.split("@")[0].replace(/[._-]/g, " ") || "User";

    login({
      name: displayName,
      email,
      isGuest: false,
    });
    router.replace("/");
  };

  const handleGuest = () => {
    login({
      name: "Guest",
      email: "guest@translater.app",
      isGuest: true,
    });
    router.replace("/");
  };

  const isSignUp = state.mode === "signup";

  return (
    <AmbientScreen aura="emerald">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-between px-6 pt-10 pb-8"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View className="items-center mt-4">
            <View className="h-14 w-14 items-center justify-center rounded-3xl bg-accent mb-5">
              <Ionicons name="language" size={28} color="#0D0F0E" />
            </View>
            <Text className="text-[28px] font-bold tracking-tight text-white text-center">
              {isSignUp ? "Create Account" : "Welcome Back"}
            </Text>
            <Text className="mt-2 text-[14px] leading-5 text-muted text-center px-4">
              {isSignUp
                ? "Sign up to save your languages and translate seamlessly."
                : "Sign in to continue translating across 16+ languages."}
            </Text>
          </View>

          {/* Frosted Glass Auth Card */}
          <GlassCard variant="elevated" className="p-5 my-8">
            {/* Mode Switcher Pill */}
            <View className="flex-row rounded-full bg-surface2 border border-line p-1 mb-5">
              <Pressable
                onPress={() => {
                  triggerHaptic("selection");
                  updateState({ mode: "signin", error: null });
                }}
                className={`flex-1 rounded-full py-2.5 items-center ${
                  !isSignUp ? "bg-accent" : ""
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    !isSignUp ? "text-ink" : "text-white/70"
                  }`}
                >
                  Sign In
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  triggerHaptic("selection");
                  updateState({ mode: "signup", error: null });
                }}
                className={`flex-1 rounded-full py-2.5 items-center ${
                  isSignUp ? "bg-accent" : ""
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    isSignUp ? "text-ink" : "text-white/70"
                  }`}
                >
                  Create Account
                </Text>
              </Pressable>
            </View>

            {isSignUp ? (
              <View className="mb-3.5">
                <Text className="text-xs font-medium text-muted mb-1.5 ml-1">
                  Full Name
                </Text>
                <View className="flex-row items-center rounded-2xl border border-line bg-glass px-4 py-3">
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color="rgba(255,255,255,0.45)"
                  />
                  <TextInput
                    value={state.name}
                    onChangeText={(name) => updateState({ name, error: null })}
                    placeholder="Aarav Sharma"
                    placeholderTextColor="rgba(255,255,255,0.34)"
                    className="ml-3 flex-1 text-[15px] text-white"
                  />
                </View>
              </View>
            ) : null}

            <View className="mb-3.5">
              <Text className="text-xs font-medium text-muted mb-1.5 ml-1">
                Email
              </Text>
              <View className="flex-row items-center rounded-2xl border border-line bg-glass px-4 py-3">
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color="rgba(255,255,255,0.45)"
                />
                <TextInput
                  value={state.email}
                  onChangeText={(email) => updateState({ email, error: null })}
                  placeholder="you@example.com"
                  placeholderTextColor="rgba(255,255,255,0.34)"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="ml-3 flex-1 text-[15px] text-white"
                />
              </View>
            </View>

            <View>
              <Text className="text-xs font-medium text-muted mb-1.5 ml-1">
                Password
              </Text>
              <View className="flex-row items-center rounded-2xl border border-line bg-glass px-4 py-3">
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="rgba(255,255,255,0.45)"
                />
                <TextInput
                  value={state.password}
                  onChangeText={(password) =>
                    updateState({ password, error: null })
                  }
                  placeholder="••••••••"
                  placeholderTextColor="rgba(255,255,255,0.34)"
                  secureTextEntry={!state.showPassword}
                  className="ml-3 flex-1 text-[15px] text-white"
                />
                <Pressable
                  onPress={() => {
                    triggerHaptic("light");
                    updateState({ showPassword: !state.showPassword });
                  }}
                  accessibilityLabel={
                    state.showPassword ? "Hide password" : "Show password"
                  }
                >
                  <Ionicons
                    name={state.showPassword ? "eye-off-outline" : "eye-outline"}
                    size={18}
                    color="rgba(255,255,255,0.55)"
                  />
                </Pressable>
              </View>
            </View>

            {state.error ? (
              <Text className="mt-3 text-xs text-red-400 ml-1">
                {state.error}
              </Text>
            ) : null}
          </GlassCard>

          {/* Bottom Actions */}
          <View className="gap-3">
            <Button
              variant="primary"
              label={isSignUp ? "Create Account" : "Sign In"}
              onPress={handleSubmit}
            />
            <Button
              variant="secondary"
              label="Continue as Guest"
              onPress={handleGuest}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AmbientScreen>
  );
}
