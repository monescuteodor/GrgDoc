/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#6D35A8",
          dark: "#5B2C8E",
          light: "#7D45B8",
          hover: "#7D45B8",
          subtle: "rgba(109,53,168,0.15)",
        },
      },
      borderRadius: {
        ribbon: "8px",
        card: "12px",
        modal: "14px",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"],
      },
      boxShadow: {
        page: "0 4px 32px rgba(0,0,0,0.35)",
        "page-light": "0 4px 24px rgba(0,0,0,0.12)",
        widget: "0 8px 32px rgba(0,0,0,0.4)",
        "widget-light": "0 8px 24px rgba(0,0,0,0.15)",
      },
    },
  },
  plugins: [],
};
