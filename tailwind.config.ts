import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "arya-bg": "#080706",
        "arya-bg-alt": "#11100F",
        "arya-surface": "#171513",
        "arya-text": "#F4EBDD",
        "arya-text-muted": "#AAA39A",
        "arya-gold": "#C9953E",
        "arya-gold-bright": "#E4B45E",
        // Keep old colors temporarily to avoid hard crashes during migration
        black: "#000000",
        "prussian-blue": "#14213d",
        orange: "#fca311",
        "alabaster-grey": "#e5e5e5",
        white: "#ffffff",
        dark: "#000000",
        gold: "#fca311", 
      },
      fontFamily: {
        sans: ["var(--font-inter)"],
        serif: ["var(--font-playfair)", "serif"],
      },
      fontSize: {
        "arya-hero": "clamp(48px, 7vw, 120px)",
        "arya-section": "clamp(42px, 6vw, 90px)",
      },
      spacing: {
        "arya-px-desk": "6vw", // average of 5-7vw
        "arya-px-mob": "24px",
        "arya-py-desk": "150px", // average of 120-180px
        "arya-py-mob": "85px", // average of 70-100px
      }
    },
  },
  plugins: [],
};
export default config;
