import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        card: "var(--card)",
        border: "var(--border)",
        text: "var(--text)",
        muted: "var(--muted)",
        brand: {
          500: "#2E7D6E",
          600: "#246a5d",
        },
      },
      boxShadow: {
        soft: "0 8px 28px rgba(0,0,0,.08)",
      },
    },
  },
  plugins: [],
};
export default config;
