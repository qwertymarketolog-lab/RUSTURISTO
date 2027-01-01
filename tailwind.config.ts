import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Semantic roles are the stable API for new UI primitives.
        primary: { DEFAULT: "hsl(var(--rt-primary) / <alpha-value>)", foreground: "hsl(var(--rt-primary-foreground) / <alpha-value>)" },
        surface: { DEFAULT: "hsl(var(--rt-surface) / <alpha-value>)", muted: "hsl(var(--rt-surface-muted) / <alpha-value>)" },
        canvas: "hsl(var(--rt-background) / <alpha-value>)",
        foreground: "hsl(var(--rt-foreground) / <alpha-value>)",
        muted: "hsl(var(--rt-text-muted) / <alpha-value>)",
        border: "hsl(var(--rt-border) / <alpha-value>)",
        ring: "hsl(var(--rt-ring) / <alpha-value>)",
        success: { DEFAULT: "hsl(var(--rt-success) / <alpha-value>)", soft: "hsl(var(--rt-success-soft) / <alpha-value>)" },
        warning: { DEFAULT: "hsl(var(--rt-warning) / <alpha-value>)", soft: "hsl(var(--rt-warning-soft) / <alpha-value>)" },
        danger: { DEFAULT: "hsl(var(--rt-danger) / <alpha-value>)", soft: "hsl(var(--rt-danger-soft) / <alpha-value>)", foreground: "hsl(var(--rt-danger-foreground) / <alpha-value>)" },
        // Backward-compatible brand palettes used by existing screens.
        ural: {
          50: "#f4f6f8", 100: "#e6ebf0", 200: "#cbd6e0", 300: "#9db2c4",
          400: "#6d8ca5", 500: "#4a6e8c", 600: "#365873", 700: "#2b475d",
          800: "#233a4c", 900: "#1b2d3c", 950: "#0f1b26",
        },
        copper: {
          50: "#fdf5ee", 100: "#fae6d3", 200: "#f4cda8", 300: "#e9a86f",
          400: "#dd8442", 500: "#c96323", 600: "#b04e1a", 700: "#8e3e18",
          800: "#733319", 900: "#5f2b18",
        },
      },
      borderRadius: {
        "rt-sm": "var(--rt-radius-sm)", "rt-md": "var(--rt-radius-md)",
        "rt-lg": "var(--rt-radius-lg)", "rt-xl": "var(--rt-radius-xl)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
      },
      maxWidth: { shell: "1440px" },
    },
  },
  plugins: [],
};

export default config;
