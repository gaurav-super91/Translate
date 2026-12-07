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
  focusedField: "name" | "email" | "password" | null;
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
    focusedField: null,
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
          contentContainerClassName="flex-grow justify-between px-6 pt-12 pb-8"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View className="items-center mt-4">
            <View className="h-20 w-20 rounded-4xl bg-accent/15 items-center justify-center mb-5">
              <View className="h-14 w-14 rounded-2xl bg-accent items-center justify-center">
                <Ionicons name="language" size={28} color="#0D0F0E" />
              </View>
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

          {/* Auth Card */}
          <GlassCard variant="elevated" className="p-5 my-7">
            {/* Mode Switcher */}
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
                    !isSignUp ? "text-ink" : "text-white/75"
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
                    isSignUp ? "text-ink" : "text-white/75"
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
                <View
                  className={`flex-row items-center rounded-2xl border px-3.5 py-3 ${
                    state.focusedField === "name"
                      ? "border-accent/60 bg-glass-strong"
                      : "border-line bg-glass"
                  }`}
                >
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color={
                      state.focusedField === "name"
                        ? "#D7EB26"
                        : "rgba(255,255,255,0.45)"
                    }
                  />
                  <TextInput
                    value={state.name}
                    onChangeText={(name) => updateState({ name, error: null })}
                    onFocus={() => updateState({ focusedField: "name" })}
                    onBlur={() => updateState({ focusedField: null })}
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
              <View
                className={`flex-row items-center rounded-2xl border px-3.5 py-3 ${
                  state.focusedField === "email"
                    ? "border-accent/60 bg-glass-strong"
                    : "border-line bg-glass"
                }`}
              >
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={
                    state.focusedField === "email"
                      ? "#D7EB26"
                      : "rgba(255,255,255,0.45)"
                  }
                />
                <TextInput
                  value={state.email}
                  onChangeText={(email) => updateState({ email, error: null })}
                  onFocus={() => updateState({ focusedField: "email" })}
                  onBlur={() => updateState({ focusedField: null })}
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
              <View
                className={`flex-row items-center rounded-2xl border px-3.5 py-3 ${
                  state.focusedField === "password"
                    ? "border-accent/60 bg-glass-strong"
                    : "border-line bg-glass"
                }`}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={
                    state.focusedField === "password"
                      ? "#D7EB26"
                      : "rgba(255,255,255,0.45)"
                  }
                />
                <TextInput
                  value={state.password}
                  onChangeText={(password) =>
                    updateState({ password, error: null })
                  }
                  onFocus={() => updateState({ focusedField: "password" })}
                  onBlur={() => updateState({ focusedField: null })}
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
                  hitSlop={8}
                  accessibilityLabel={
                    state.showPassword ? "Hide password" : "Show password"
                  }
                  className="ml-2"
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
              <View className="mt-4 flex-row items-center rounded-2xl border border-red-400/30 bg-red-400/10 px-3.5 py-2.5">
                <Ionicons name="alert-circle" size={16} color="#F87171" />
                <Text className="ml-2 text-xs text-red-300 flex-1">
                  {state.error}
                </Text>
              </View>
            ) : null}
          </GlassCard>

          {/* Bottom Actions */}
          <View className="gap-3">
            <Button
              variant="primary"
              label={isSignUp ? "Create Account" : "Sign In"}
              onPress={handleSubmit}
              rightIcon={
                <Ionicons name="arrow-forward" size={18} color="#0D0F0E" />
              }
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
