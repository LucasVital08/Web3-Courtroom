import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // "Digital courtroom" palette: deep ink blues + gold accent.
        ink: {
          950: "#070B14",
          900: "#0B1120",
          850: "#101830",
          800: "#151F3C",
          700: "#1E2A4A",
          600: "#2C3A5E",
        },
        gold: {
          300: "#EAD7A4",
          400: "#DCC17F",
          500: "#C9A75E",
          600: "#A88641",
        },
        verdict: {
          green: "#3DDC97",
          red: "#F45B69",
          amber: "#F5B841",
        },
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "'Times New Roman'", "serif"],
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "'Segoe UI'",
          "Roboto",
          "sans-serif",
        ],
        mono: ["ui-monospace", "'SF Mono'", "Menlo", "Consolas", "monospace"],
      },
      backgroundImage: {
        "hero-grid":
          "linear-gradient(rgba(201,167,94,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(201,167,94,0.05) 1px, transparent 1px)",
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 30px -12px rgba(0,0,0,0.6)",
        glow: "0 0 40px -10px rgba(201,167,94,0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
