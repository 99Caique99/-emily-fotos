import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    screens: {
      xs: "420px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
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
      boxShadow: {
        soft: "0 1px 2px rgba(28, 24, 21, 0.04), 0 8px 24px -8px rgba(28, 24, 21, 0.10)",
        lift: "0 4px 8px rgba(28, 24, 21, 0.06), 0 16px 40px -12px rgba(28, 24, 21, 0.18)",
        "glow-accent": "0 0 0 1px rgba(193, 122, 31, 0.15), 0 8px 30px -8px rgba(193, 122, 31, 0.35)",
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out both",
        "fade-in-up": "fade-in-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "scale-in": "scale-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) both",
        float: "float 7s ease-in-out infinite",
        "float-delayed": "float 9s ease-in-out infinite 1.5s",
        shimmer: "shimmer 1.8s ease-in-out infinite",
        "spin-slow": "spin 14s linear infinite",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "50%": { transform: "translate(2%, -4%) scale(1.05)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        shimmer: "linear-gradient(100deg, transparent 30%, rgba(255,255,255,0.55) 50%, transparent 70%)",
      },
    },
  },
  plugins: [],
};

export default config;
