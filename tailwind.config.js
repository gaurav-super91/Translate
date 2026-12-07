/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        accent: "#D7EB26",
        "accent-dim": "#A9BE18",
        ink: "#0D0F0E",
        surface: "#171918",
        surface2: "#232524",
        surface3: "#2C2E2D",
        line: "rgba(255, 255, 255, 0.09)",
        "line-strong": "rgba(255, 255, 255, 0.16)",
        glass: "rgba(255, 255, 255, 0.06)",
        "glass-strong": "rgba(255, 255, 255, 0.11)",
        muted: "rgba(255, 255, 255, 0.56)",
        subtle: "rgba(255, 255, 255, 0.36)",
        aura: {
          lime: "#B6E51E",
          emerald: "#3B6E3C",
          teal: "#14524C",
        },
      },
      borderRadius: {
        "3xl": "24px",
        "4xl": "32px",
      },
    },
  },
  plugins: [],
};
