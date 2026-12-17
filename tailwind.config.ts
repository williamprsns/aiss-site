import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#13233A",
        slate: "#4A5A70",
        steel: "#C3CEDA",
        mist: "#EEF1F4",
        chore: "#DCE2E9",
        moss: "#1F6B4F",
        fern: "#E6F0EB",
      },
      fontFamily: {
        sans: ["'Schibsted Grotesk'", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      maxWidth: { page: "72rem" },
    },
  },
  plugins: [],
} satisfies Config;
