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
      cx: "82%",
      cy: "12%",
      rx: "72%",
      ry: "44%",
    },
    emerald: {
      primary: "#B2DF28",
      secondary: "#2D6A4F",
      cx: "24%",
      cy: "10%",
      rx: "78%",
      ry: "46%",
    },
    teal: {
      primary: "#1C6B5E",
      secondary: "#0F3D3E",
      cx: "50%",
      cy: "8%",
      rx: "82%",
      ry: "40%",
    },
    subtle: {
      primary: "#3D5A24",
      secondary: "#123834",
      cx: "75%",
      cy: "6%",
      rx: "70%",
      ry: "32%",
    },
  },
} as const;

export type AuraVariant = keyof typeof THEME.auras;
