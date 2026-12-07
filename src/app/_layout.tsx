import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AppPreferencesProvider } from "../context/AppPreferencesContext";

import "../global.css";

export default function RootLayout() {
  return (
    <AppPreferencesProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#0D0F0E" },
          animation: "fade",
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
      </Stack>
    </AppPreferencesProvider>
  );
}
