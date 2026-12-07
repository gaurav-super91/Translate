import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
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

type AuthFieldProps = {
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  glow: SharedValue<number>;
  secureTextEntry?: boolean;
  keyboardType?: "email-address";
  right?: ReactNode;
};

function AuthField(props: AuthFieldProps) {
  const {
    label,
    iconName,
    value,
    onChangeText,
    placeholder,
    focused,
    onFocus,
    onBlur,
    glow,
    secureTextEntry,
    keyboardType,
    right,
  } = props;

  const fillStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.45,
  }));
  const borderStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <View className="mb-3.5">
      <Text className="text-xs font-medium text-muted mb-1.5 ml-1">
        {label}
      </Text>
      <View className="flex-row items-center rounded-2xl border border-line bg-glass px-3.5 py-3 overflow-hidden">
        <Animated.View
          style={fillStyle}
          className="absolute inset-0 bg-accent/15"
          pointerEvents="none"
        />
        <Animated.View
          style={borderStyle}
          className="absolute inset-0 rounded-2xl border-2 border-accent/80"
          pointerEvents="none"
        />
        <Ionicons
          name={iconName}
          size={18}
          color={focused ? "#D7EB26" : "rgba(255,255,255,0.45)"}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          placeholderTextColor="rgba(255,255,255,0.34)"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === "email-address" ? "none" : undefined}
          autoCorrect={false}
          className="ml-3 flex-1 text-[15px] text-white"
        />
        {right}
      </View>
    </View>
  );
}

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

  const triggerShake = () => {
    shakeX.value = withSequence(
      withTiming(-14, { duration: 60 }),
      withTiming(14, { duration: 80 }),
      withTiming(-10, { duration: 80 }),
      withTiming(8, { duration: 70 }),
      withTiming(-4, { duration: 60 }),
      withTiming(0, { duration: 70 }),
    );
  };

  const handleSubmit = () => {
    const email = state.email.trim();
    const password = state.password;
    const name = state.name.trim();

    if (state.mode === "signup" && name.length < 2) {
      triggerShake();
      updateState({ error: "Please enter your name." });
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      triggerShake();
      updateState({ error: "Enter a valid email address." });
      return;
    }

    if (password.length < 4) {
      triggerShake();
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

  // Entrance animation values (splash-style choreography)
  const logoScale = useSharedValue(0.6);
  const logoOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(18);
  const taglineOpacity = useSharedValue(0);
  const taglineY = useSharedValue(14);
  const cardOpacity = useSharedValue(0);
  const cardY = useSharedValue(26);
  const actionsOpacity = useSharedValue(0);
  const actionsY = useSharedValue(20);
  const badgeBob = useSharedValue(0);
  const badgeGlowScale = useSharedValue(1);
  const badgeGlowOpacity = useSharedValue(0.5);
  const ringSpin = useSharedValue(0);
  const ringOpacity = useSharedValue(0);

  // Validation shake offset for the auth card
  const shakeX = useSharedValue(0);
  // Keyboard-driven vertical raise
  const keyboardRaise = useSharedValue(0);
  // Password eye icon spin
  const pwIconSpin = useSharedValue(0);
  // Per-field focus glows
  const nameGlow = useSharedValue(0);
  const emailGlow = useSharedValue(0);
  const passGlow = useSharedValue(0);
  // Mode-switch card content transition
  const switchOpacity = useSharedValue(1);
  const switchY = useSharedValue(0);
  const switchScale = useSharedValue(1);
  const switchPill = useSharedValue(0);
  const pillSlip = useSharedValue(0);

  const glowFor = (field: "name" | "email" | "password") =>
    field === "name" ? nameGlow : field === "email" ? emailGlow : passGlow;

  const focusField = (field: "name" | "email" | "password") => {
    updateState({ focusedField: field });
    glowFor(field).value = withTiming(1, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  };

  const blurField = () => {
    updateState({ focusedField: null });
    nameGlow.value = withTiming(0, { duration: 220 });
    emailGlow.value = withTiming(0, { duration: 220 });
    passGlow.value = withTiming(0, { duration: 220 });
  };

  useEffect(() => {
    const out = Easing.out(Easing.cubic);

    // Logo badge pops in
    logoOpacity.value = withTiming(1, { duration: 420 });
    logoScale.value = withSpring(1, { damping: 13, stiffness: 150 });

    // Title slides up
    titleOpacity.value = withDelay(240, withTiming(1, { duration: 440 }));
    titleY.value = withDelay(
      240,
      withTiming(0, { duration: 440, easing: out }),
    );

    // Tagline follows
    taglineOpacity.value = withDelay(380, withTiming(1, { duration: 420 }));
    taglineY.value = withDelay(
      380,
      withTiming(0, { duration: 420, easing: out }),
    );

    // Auth card rises in
    cardOpacity.value = withDelay(520, withTiming(1, { duration: 520 }));
    cardY.value = withDelay(520, withTiming(0, { duration: 520, easing: out }));

    // Bottom actions arrive last
    actionsOpacity.value = withDelay(700, withTiming(1, { duration: 500 }));
    actionsY.value = withDelay(
      700,
      withTiming(0, { duration: 500, easing: out }),
    );

    // Gentle endless bob on the logo badge
    badgeBob.value = withRepeat(
      withTiming(-6, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );

    // Breathing glow behind the badge
    badgeGlowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.9, { duration: 1300, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.4, { duration: 1300, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      true,
    );
    badgeGlowScale.value = withRepeat(
      withSequence(
        withTiming(1.14, { duration: 1300, easing: Easing.inOut(Easing.quad) }),
        withTiming(1.02, { duration: 1300, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      true,
    );

    // Orbiting dashed ring around the badge
    ringOpacity.value = withTiming(1, { duration: 700 });
    ringSpin.value = withRepeat(
      withTiming(360, { duration: 9000, easing: Easing.linear }),
      -1,
      false,
    );
  }, [
    actionsOpacity,
    actionsY,
    badgeBob,
    badgeGlowOpacity,
    badgeGlowScale,
    ringOpacity,
    ringSpin,
    cardOpacity,
    cardY,
    logoOpacity,
    logoScale,
    taglineOpacity,
    taglineY,
    titleOpacity,
    titleY,
    keyboardRaise,
  ]);

  // Raise the whole screen content smoothly when the keyboard appears
  // (driven by a Reanimated shared value so it animates on the UI thread)
  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () => {
      keyboardRaise.value = withTiming(1, {
        duration: 260,
        easing: Easing.out(Easing.cubic),
      });
    });
    const hide = Keyboard.addListener("keyboardDidHide", () => {
      keyboardRaise.value = withTiming(0, {
        duration: 280,
        easing: Easing.inOut(Easing.cubic),
      });
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [keyboardRaise]);

  // Replay a quick fade + drop when the auth mode switches
  useEffect(() => {
    switchOpacity.value = 0;
    switchY.value = 12;
    switchScale.value = 0.97;
    switchOpacity.value = withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    switchY.value = withTiming(0, {
      duration: 320,
      easing: Easing.out(Easing.cubic),
    });
    switchScale.value = withSpring(1, { damping: 16, stiffness: 170 });
    switchPill.value = state.mode === "signin" ? 0 : 1;
  }, [state.mode]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }, { translateY: badgeBob.value }],
  }));
  const badgeGlowStyle = useAnimatedStyle(() => ({
    opacity: badgeGlowOpacity.value,
    transform: [{ scale: badgeGlowScale.value }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ rotate: `${ringSpin.value}deg` }],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineY.value }],
  }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardY.value }],
  }));
  const actionsStyle = useAnimatedStyle(() => ({
    opacity: actionsOpacity.value,
    transform: [{ translateY: actionsY.value }],
  }));

  // Mode-switch content transition
  const fieldsSwitchStyle = useAnimatedStyle(() => ({
    opacity: switchOpacity.value,
    transform: [{ translateY: switchY.value }, { scale: switchScale.value }],
  }));

  // Sliding pill behind the active mode tab
  const pillStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withSpring(switchPill.value * pillSlip.value, {
          damping: 18,
          stiffness: 220,
        }),
      },
    ],
  }));

  // Validation shake on the card
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  // Smooth keyboard raise for the brand header
  const headerRiseStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -keyboardRaise.value * 24 }],
  }));

  // Password eye spin
  const pwIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${pwIconSpin.value}deg` }],
  }));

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
          <Animated.View style={headerRiseStyle} className="items-center mt-4">
            <View className="h-24 w-24 items-center justify-center mb-6">
              {/* Breathing glow */}
              <Animated.View
                style={badgeGlowStyle}
                className="absolute h-24 w-24 rounded-full bg-accent/25"
              />
              {/* Orbiting dashed ring */}
              <Animated.View
                style={ringStyle}
                className="absolute h-[108px] w-[108px] rounded-full border-[1.5px] border-dashed border-accent/50"
              />
              {/* Badge */}
              <Animated.View
                style={logoStyle}
                className="h-20 w-20 rounded-4xl bg-accent/15 items-center justify-center"
              >
                <View className="h-14 w-14 rounded-2xl bg-accent items-center justify-center">
                  <Ionicons name="language" size={28} color="#0D0F0E" />
                </View>
              </Animated.View>
            </View>

            <Animated.Text
              style={titleStyle}
              className="text-[28px] font-bold tracking-tight text-white text-center"
            >
              {isSignUp ? "Create Account" : "Welcome Back"}
            </Animated.Text>
            <Animated.Text
              style={taglineStyle}
              className="mt-2 text-[14px] leading-5 text-muted text-center px-4"
            >
              {isSignUp
                ? "Sign up to save your languages and translate seamlessly."
                : "Sign in to continue translating across 16+ languages."}
            </Animated.Text>
          </Animated.View>

          {/* Auth Card */}
          <Animated.View style={[cardStyle, shakeStyle]}>
            <GlassCard variant="elevated" className="p-5 my-7">
              {/* Mode Switcher — sliding pill */}
              <View
                className="flex-row rounded-full bg-surface2 border border-line p-1 mb-5 overflow-hidden"
                onLayout={(e) => {
                  pillSlip.value = (e.nativeEvent.layout.width - 8) / 2;
                }}
              >
                <Animated.View
                  style={[
                    pillStyle,
                    {
                      position: "absolute",
                      left: 4,
                      top: 4,
                      bottom: 4,
                      width: "50%",
                    },
                  ]}
                  className="rounded-full bg-accent"
                />
                {(["signin", "signup"] as const).map((mode) => {
                  const active = state.mode === mode;
                  return (
                    <Pressable
                      key={mode}
                      onPress={() => {
                        triggerHaptic("selection");
                        updateState({ mode, error: null });
                      }}
                      className="flex-1 rounded-full py-2.5 items-center"
                    >
                      <Text
                        className={`text-xs font-bold ${
                          active ? "text-ink" : "text-white/75"
                        }`}
                      >
                        {mode === "signin" ? "Sign In" : "Create Account"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Animated.View style={fieldsSwitchStyle}>
                {isSignUp && (
                  <AuthField
                    label="Full Name"
                    iconName="person-outline"
                    value={state.name}
                    onChangeText={(name) => updateState({ name, error: null })}
                    placeholder="Aarav Sharma"
                    focused={state.focusedField === "name"}
                    onFocus={() => focusField("name")}
                    onBlur={blurField}
                    glow={nameGlow}
                  />
                )}

                <AuthField
                  label="Email"
                  iconName="mail-outline"
                  value={state.email}
                  onChangeText={(email) => updateState({ email, error: null })}
                  placeholder="you@example.com"
                  focused={state.focusedField === "email"}
                  onFocus={() => focusField("email")}
                  onBlur={blurField}
                  glow={emailGlow}
                  keyboardType="email-address"
                />

                <AuthField
                  label="Password"
                  iconName="lock-closed-outline"
                  value={state.password}
                  onChangeText={(password) =>
                    updateState({ password, error: null })
                  }
                  placeholder="••••••••"
                  focused={state.focusedField === "password"}
                  onFocus={() => focusField("password")}
                  onBlur={blurField}
                  glow={passGlow}
                  secureTextEntry={!state.showPassword}
                  right={
                    <Animated.View style={pwIconStyle}>
                      <Pressable
                        onPress={() => {
                          triggerHaptic("light");
                          updateState({ showPassword: !state.showPassword });
                          pwIconSpin.value = withSequence(
                            withTiming(180, {
                              duration: 240,
                              easing: Easing.out(Easing.cubic),
                            }),
                            withTiming(0, { duration: 180 }),
                          );
                        }}
                        hitSlop={8}
                        accessibilityLabel={
                          state.showPassword ? "Hide password" : "Show password"
                        }
                        className="ml-2"
                      >
                        <Ionicons
                          name={
                            state.showPassword
                              ? "eye-off-outline"
                              : "eye-outline"
                          }
                          size={18}
                          color="rgba(255,255,255,0.55)"
                        />
                      </Pressable>
                    </Animated.View>
                  }
                />

                {state.error ? (
                  <View className="mt-4 flex-row items-center rounded-2xl border border-red-400/30 bg-red-400/10 px-3.5 py-2.5">
                    <Ionicons name="alert-circle" size={16} color="#F87171" />
                    <Text className="ml-2 text-xs text-red-300 flex-1">
                      {state.error}
                    </Text>
                  </View>
                ) : null}
              </Animated.View>
            </GlassCard>
          </Animated.View>

          {/* Bottom Actions */}
          <Animated.View style={actionsStyle} className="gap-3">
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
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AmbientScreen>
  );
}
