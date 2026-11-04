/** @type {import('tailwindcss').Config} */
// The Brain Maze brand: coral + navy, squared display type, softly squared corners.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        display: ['"Saira"', '"Inter"', "system-ui", "sans-serif"],
      },
      colors: {
        paper: "#FFF8F5", // warm off-white with a hint of coral
        ink: "#23305C", // brand navy
        charcoal: "#121933", // deep navy for dark mode
        accent: {
          DEFAULT: "#F07067", // brand coral
          soft: "#FDE6E3",
          dark: "#F58A81",
          ink: "#C9473E", // coral dark enough for small text on light backgrounds
        },
        // Neutrals tinted toward the brand navy (replaces Tailwind's grey zinc everywhere).
        zinc: {
          50: "#F7F7FA",
          100: "#EEEFF5",
          200: "#E0E2EC",
          300: "#C5C9DA",
          400: "#8F95AF",
          500: "#676E8B",
          600: "#4D5475",
          700: "#363E62",
          800: "#1F2848",
          900: "#171E3B",
        },
      },
      borderRadius: {
        "2xl": "0.75rem",
        xl: "0.625rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(35,48,92,0.05), 0 4px 16px rgba(35,48,92,0.06)",
      },
    },
  },
  plugins: [],
};
