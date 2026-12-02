import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14202B", mist: "#EEF1F4", line: "#D3DAE1",
        inscope: "#1F7A4D", outscope: "#B3261E", ambiguous: "#9A5B00",
      },
      fontFamily: { sans: ["var(--font-plex)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
} satisfies Config;
