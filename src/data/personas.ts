export type VoicePersona = {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  badgeBg: string;
  rate: number;
  pitch: number;
  voiceOverride?: string;
};

export const VOICE_PERSONAS: VoicePersona[] = [
  {
    id: "natural",
    title: "Natural Studio",
    subtitle: "Balanced AI",
    emoji: "🎙️",
    badgeBg: "#F4C7DF",
    rate: 1.0,
    pitch: 1.0,
  },
  {
    id: "british",
    title: "British Accent",
    subtitle: "Accents",
    emoji: "🎩",
    badgeBg: "#D4C4F9",
    rate: 0.96,
    pitch: 1.02,
    voiceOverride: "en-GB",
  },
  {
    id: "expressive",
    title: "Warm Local",
    subtitle: "Conversational",
    emoji: "✨",
    badgeBg: "#C5E8F7",
    rate: 1.06,
    pitch: 1.08,
  },
  {
    id: "slow",
    title: "Clear & Slow",
    subtitle: "Learning Mode",
    emoji: "🎧",
    badgeBg: "#E4E8B6",
    rate: 0.78,
    pitch: 0.98,
  },
];

export function getVoicePersona(id: string): VoicePersona {
  return VOICE_PERSONAS.find((p) => p.id === id) ?? VOICE_PERSONAS[0];
}
