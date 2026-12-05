/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: {
          50: "#F0EFFE",
          100: "#E5E3FD",
          200: "#CFCBF9",
          300: "#A9A1F3",
          400: "#857AEC",
          500: "#635BFF",
          600: "#5147E5",
          700: "#433AC2",
          800: "#38319C",
          900: "#2C2775",
        },
        ink: {
          DEFAULT: "#171923",
          soft: "#667085",
          muted: "#98A2B3",
        },
        appbg: "#F7F8FC",
        line: "#E7E9F0",
        success: "#16A36A",
        warning: "#E5A000",
        danger: "#DC5252",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
