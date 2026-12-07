---
name: translater-ui
description: >-
  Design system, NativeWind token guide, and reusable UI component playbook for
  the Translater Expo app. Use whenever creating or styling screens, onboarding
  flows, modals, voice cards, or NativeWind components in this workspace.
---

# Translater NativeWind UI System

Use this skill to keep every screen and component consistent with the Translater
obsidian-glass and electric-volt aesthetic built on **NativeWind v4** and Expo SDK 58.

## Core Aesthetic Rules

1. **Canvas**: Always wrap full screens in `AmbientScreen` (`#0D0F0E` obsidian base with an organic top-edge radial mesh aura: `lime`, `emerald`, `teal`, or `subtle`). Never use flat grey (`#1D1D1D`) backgrounds.
2. **Surface Hierarchy**: Use `GlassCard` (`bg-glass`, `bg-glass-strong`, `bg-surface`) with hairline `border-line` (`rgba(255,255,255,0.09)`) and generous corners (`rounded-3xl` / `rounded-4xl`).
3. **Volt Accent Restraint**: Reserve `#D7EB26` (`bg-accent` / `text-accent`) strictly for primary CTAs (`Next`, `Get Started`, `Translate`), active pagination dots, language swap circle, and active selection borders.
4. **NativeWind First**: Style layout, spacing, typography, and colors using `className` with tokens defined in `tailwind.config.js`. Avoid inline `StyleSheet.create` objects unless animating Reanimated styles or sizing SVG primitives.

## Reusable UI Components (`src/components/ui/`)

Import components directly by path (avoid barrel files):

- `AmbientScreen` (`src/components/ui/AmbientScreen.tsx`): Full-screen obsidian canvas with top radial aura (`lime` | `emerald` | `teal` | `subtle`) and `SafeAreaView`.
- `GlassCard` (`src/components/ui/GlassCard.tsx`): Frosted translucent container (`default` | `elevated` | `solid` | `accent`).
- `Button` (`src/components/ui/Button.tsx`): Animated pill CTA (`primary` Volt lime, `secondary` dark charcoal, `glass` translucent action bar, `icon` circular button) with built-in press spring and haptics.
- `PaginationDots` (`src/components/ui/PaginationDots.tsx`): Step dots with elongated Volt active indicator.
- `VoiceWaveCard` (`src/components/ui/VoiceWaveCard.tsx`): Signature dark card with animated `#D7EB26` lime wave crest and centered glassmorphic halo Play/Pause/Mic button.
- `GlowingMicBubble` (`src/components/ui/GlowingMicBubble.tsx`): Animated pulsing Volt `#D7EB26` circular voice bubble with expanding sonar rings for tap-to-listen speech input.
- `PersonaGridCard` (`src/components/ui/PersonaGridCard.tsx`): Frosted 2x2 grid tile with pastel circular badge (`56px`), title, and category subtitle.
- `HighlightedTranscript` (`src/components/ui/HighlightedTranscript.tsx`): Floating timer/status pill paired with muted-prefix + bright-active live phrase typography.

## Translater Domain Components (`src/components/`)

- `TranslatorHeader`: Brand wordmark, active voice persona pill, and onboarding replay trigger.
- `LanguageBar`: Frosted `From` / `To` selector bar with centered Volt swap circle.
- `VoiceOutputCard`: Frosted output panel with copy chip, romanization, and full-width `"Generate Voice"` pill button.
- `LanguagePicker` & `VoicePersonaModal`: Bottom-sheet modals matching the obsidian surface and hairline border language.

## Design Tokens

See [Design Tokens Reference](./references/design-tokens.md) for the exact hex values, opacity scales, and NativeWind class mappings.

## Verification Checklist

Run after every UI or component change:

1. `npx tsc --noEmit` — verify zero TypeScript errors.
2. `npx expo lint` — verify ESLint & Expo Router rules pass.
