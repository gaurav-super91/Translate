export const THEME = {
  colors: {
    ink: "#0D0F0E",
    surface: "#171918",
    surface2: "#232524",
    surface3: "#2C2E2D",
    accent: "#D7EB26",
    accentDim: "#A9BE18",
    white: "#FFFFFF",
    muted: "rgba(255, 255, 255, 0.56)",
    subtle: "rgba(255, 255, 255, 0.36)",
    line: "rgba(255, 255, 255, 0.09)",
    lineStrong: "rgba(255, 255, 255, 0.16)",
    glass: "rgba(255, 255, 255, 0.06)",
    glassStrong: "rgba(255, 255, 255, 0.11)",
  },
  auras: {
    lime: {
      primary: "#C9EE1E",
      secondary: "#4B6919",
      cx: "84%",
      cy: "12%",
      rx: "90%",
      ry: "58%",
    },
    emerald: {
      primary: "#B2DF28",
      secondary: "#2D6A4F",
      cx: "24%",
      cy: "10%",
      rx: "82%",
      ry: "50%",
    },
    teal: {
      primary: "#1C6B5E",
      secondary: "#0F3D3E",
      cx: "50%",
      cy: "8%",
      rx: "88%",
      ry: "46%",
    },
    subtle: {
      primary: "#6E9E1E",
      secondary: "#1B4D42",
      cx: "84%",
      cy: "8%",
      rx: "92%",
      ry: "56%",
    },
  },
} as const;

export type AuraVariant = keyof typeof THEME.auras;
