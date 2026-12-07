import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { SplashScreen } from "../components/ui/SplashScreen";
import { AppPreferencesProvider } from "../context/AppPreferencesContext";

import "../global.css";

export default function RootLayout() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 1000 * 60 * 10,
          },
        },
      }),
  );
  const [splashDone, setSplashDone] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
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
          <Stack.Screen name="login" />
        </Stack>
        {!splashDone ? (
          <SplashScreen onFinish={() => setSplashDone(true)} />
        ) : null}
      </AppPreferencesProvider>
    </QueryClientProvider>
  );
}
