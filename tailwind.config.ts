import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta sóbria: neutros quase-pretos/quase-brancos + um único tom de destaque (âmbar).
        ink: {
          50: "#f7f7f6",
          100: "#eeece9",
          200: "#d9d5cf",
          300: "#b8b1a7",
          400: "#8f8577",
          500: "#6f6558",
          600: "#584f45",
          700: "#463f38",
          800: "#302a25",
          900: "#1c1815",
          950: "#100d0b",
        },
        accent: {
          50: "#fdf6ec",
          100: "#f9e8cc",
          200: "#f2cd8f",
          300: "#eab157",
          400: "#dd9530",
          500: "#c17a1f",
          600: "#9c6019",
          700: "#754818",
          800: "#4f3116",
          900: "#2c1c0f",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out both",
        "fade-in-up": "fade-in-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
