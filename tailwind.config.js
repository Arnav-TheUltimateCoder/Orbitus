/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        orbitus: {
          dark: "#050507",
          card: "#0A0A0E",
          cardInner: "#0E0E14",
          blue: "#0D0E15",
          lightBlue: "#161822",
          silver: "#E2E8F0",
          gold: "#D4AF37",
          goldDark: "#AA8622",
          goldLight: "#F5E6B3",
        },
        school: {
          50: "#f0fdf4",
          100: "#dcfce7",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          900: "#14532d",
        },
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 135, 0.08)",
        "glass-elevated": "0 12px 40px 0 rgba(31, 38, 135, 0.15)",
        "glass-glow": "0 0 25px -5px rgba(197, 168, 128, 0.25)",
      },
      keyframes: {
        pulseRadar: {
          "0%": { transform: "scale(0.95)", opacity: "0.8" },
          "50%": { transform: "scale(1.4)", opacity: "0" },
          "100%": { transform: "scale(0.95)", opacity: "0" },
        },
      },
      animation: {
        radar: "pulseRadar 2s cubic-bezier(0, 0, 0.2, 1) infinite",
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};

