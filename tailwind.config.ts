import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Ural industrial palette: deep slate + copper accent
        ural: {
          50: "#f4f6f8",
          100: "#e6ebf0",
          200: "#cbd6e0",
          300: "#9db2c4",
          400: "#6d8ca5",
          500: "#4a6e8c",
          600: "#365873",
          700: "#2b475d",
          800: "#233a4c",
          900: "#1b2d3c",
          950: "#0f1b26",
        },
        copper: {
          50: "#fdf5ee",
          100: "#fae6d3",
          200: "#f4cda8",
          300: "#e9a86f",
          400: "#dd8442",
          500: "#c96323",
          600: "#b04e1a",
          700: "#8e3e18",
          800: "#733319",
          900: "#5f2b18",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      maxWidth: {
        shell: "1440px",
      },
    },
  },
  plugins: [],
};

export default config;
