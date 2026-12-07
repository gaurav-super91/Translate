# Translater Design Tokens & NativeWind Reference

All tokens are registered in `tailwind.config.js` and mirrored in `src/constants/theme.ts`.

## Color Tokens

| Token | Value | NativeWind Class | Usage |
| :--- | :--- | :--- | :--- |
| `ink` | `#0D0F0E` | `bg-ink`, `text-ink` | Root obsidian background & dark text on Volt buttons |
| `surface` | `#171918` | `bg-surface` | Modal sheets, solid cards, wave card base |
| `surface2` | `#232524` | `bg-surface2` | Secondary pills (`Skip`), circular icon buttons |
| `surface3` | `#2C2E2D` | `bg-surface3` | Translucent action pills (`Generate Voice`) |
| `accent` | `#D7EB26` | `bg-accent`, `text-accent`, `border-accent` | Primary CTA pills, active dots, swap button |
| `glass` | `rgba(255, 255, 255, 0.06)` | `bg-glass` | Standard frosted cards & chips |
| `glass-strong` | `rgba(255, 255, 255, 0.11)` | `bg-glass-strong` | Elevated output & onboarding text boxes |
| `line` | `rgba(255, 255, 255, 0.09)` | `border-line` | Hairline card and pill borders |
| `muted` | `rgba(255, 255, 255, 0.56)` | `text-muted` | Subtitles, secondary labels, romanization |
| `subtle` | `rgba(255, 255, 255, 0.36)` | `text-subtle` | Character counts, language codes, placeholders |

## Ambient Aura Presets (`AmbientScreen`)

| Preset | Primary Hue | Secondary Hue | Screen Context |
| :--- | :--- | :--- | :--- |
| `lime` | `#C9EE1E` (top-right) | `#4B6919` | Onboarding Slide 1 (Voice Wave) |
| `emerald` | `#B2DF28` (top-left) | `#2D6A4F` | Onboarding Slide 2 (Voice Personas 2x2) |
| `teal` | `#1C6B5E` (top-center) | `#0F3D3E` | Onboarding Slide 3 (Text-to-Speech) |
| `subtle` | `#3D5A24` | `#123834` | Main Translator workspace |

## Typography & Radius Conventions

- **Hero Heading**: `text-[26px] font-bold tracking-tight text-white`
- **Body / Subtitle**: `text-[14px] leading-5 text-muted`
- **Card Radius**: `rounded-3xl` (`24px`) for cards and 2x2 grid tiles; `rounded-4xl` (`32px`) for bottom sheets and hero wave card.
- **Buttons**: Always `rounded-full` pill shape (`py-4 px-6`).
