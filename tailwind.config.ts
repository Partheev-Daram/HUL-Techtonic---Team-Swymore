import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "var(--void)",
        surface: "var(--surface)",
        "surface-hi": "var(--surface-hi)",
        rule: "var(--rule)",
        signal: "var(--signal)",
        alert: "var(--alert)",
        caution: "var(--caution)",
        trace: "var(--trace)",
        text: "var(--text)",
        "text-dim": "var(--text-dim)",
        "text-ghost": "var(--text-ghost)",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        none: "0",
        sm: "2px",
        DEFAULT: "3px",
        md: "4px",
      },
      letterSpacing: {
        label: "0.14em",
        display: "0.08em",
      },
      boxShadow: {
        "inner-signal": "inset 0 0 24px rgba(0,229,160,0.06)",
        "inner-alert": "inset 0 0 32px rgba(255,59,92,0.10)",
      },
      keyframes: {
        "scan-sweep": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(400%)" },
        },
        "signal-pulse": {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 0 0 rgba(0,229,160,0.4)" },
          "50%": { opacity: "0.7", boxShadow: "0 0 0 4px rgba(0,229,160,0)" },
        },
        "drift-up": {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-100%)" },
        },
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
      },
      animation: {
        "scan-sweep": "scan-sweep 1.4s linear infinite",
        "signal-pulse": "signal-pulse 1.4s ease-in-out infinite",
        blink: "blink 1s step-end infinite",
      },
    },
  },
  plugins: [],
};

export default config;
