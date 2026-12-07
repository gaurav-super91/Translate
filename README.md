# Translater

A cross-platform translation app built with **Expo** (React Native) and **NativeWind** (Tailwind CSS for React Native). Runs on iOS, Android, and web.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output you'll find options to open the app in:

- [Expo Go](https://expo.dev/go) on a physical device (scan the QR code)
- An [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- An [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- A web browser (press `w`)

## Project structure

- `src/app/` — routes (file-based routing via expo-router); every file here is a screen
- `src/components/` — reusable UI components
- `src/global.css` — Tailwind entry point (imported in `src/app/_layout.tsx`)

## Styling

This project uses **NativeWind v4** (Tailwind CSS v3). Utility classes work directly on React Native components:

```tsx
<View className="flex-1 items-center justify-center bg-white">
  <Text className="text-xl font-bold text-blue-500">Hello</Text>
</View>
```

Config lives in `tailwind.config.js` (content paths + theme) and `metro.config.js` (NativeWind input). Extend the design system in `tailwind.config.js` → `theme.extend`.

## Scripts

- `npx expo start` — dev server
- `npm run android` / `npm run ios` / `npm run web`
- `npm run lint` — ESLint
- `npx tsc --noEmit` — TypeScript check
- `npx expo-doctor` — diagnose dependency/config issues
