import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--background) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--surface) / <alpha-value>)",
          elevated: "rgb(var(--surface-elevated) / <alpha-value>)",
          accent: "rgb(var(--surface-accent) / <alpha-value>)",
        },
        border: {
          DEFAULT: "rgb(var(--border) / <alpha-value>)",
          hover: "rgb(var(--border-hover) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "rgb(var(--muted) / <alpha-value>)",
          light: "rgb(var(--muted-light) / <alpha-value>)",
        },
        amber: {
          DEFAULT: "rgb(var(--amber) / <alpha-value>)",
          dim: "rgb(var(--amber-dim) / <alpha-value>)",
          glow: "rgb(var(--amber-glow) / <alpha-value>)",
        },
        red: {
          DEFAULT: "rgb(var(--red) / <alpha-value>)",
          dim: "rgb(var(--red-dim) / <alpha-value>)",
        },
        green: {
          DEFAULT: "rgb(var(--green) / <alpha-value>)",
          dim: "rgb(var(--green-dim) / <alpha-value>)",
        },
        yellow: {
          DEFAULT: "rgb(var(--yellow) / <alpha-value>)",
        },
      },
      fontFamily: {
        heading: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      boxShadow: {
        glow: "var(--shadow-glow)",
        "glow-red": "var(--shadow-glow-red)",
        "glow-green": "var(--shadow-glow-green)",
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)",
      },
    },
  },
  plugins: [],
};
export default config;
