import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette (from the team's deck), each with tint/shade depth.
        // DEFAULT keeps the original hex so existing `bg-plum` etc. still work.
        blush: {
          light: "#FAF3F6",
          DEFAULT: "#F2E4E8",
          dark: "#E7D3DB",
        },
        mauve: {
          light: "#8C7191",
          DEFAULT: "#725873",
          dark: "#584359", // AA-safe body/secondary text on light surfaces
        },
        plum: {
          light: "#5C3E62",
          DEFAULT: "#3C2040",
          dark: "#2A1730", // deepest — gradients / high-contrast headings
        },
        "lavender-gray": {
          light: "#C7C8D6",
          DEFAULT: "#AAABBF",
          dark: "#83849B", // use when lavender needs to be readable text
        },
        peach: {
          light: "#F8DCC2",
          DEFAULT: "#F2CAA7",
          dark: "#E9B084",
          deep: "#C97F3F", // dark peach for text/icons that must pass AA
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Fraunces", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Nunito Sans", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Intentional type scale with paired line-heights.
        caption: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.04em" }],
        body: ["1rem", { lineHeight: "1.65" }],
        "body-lg": ["1.125rem", { lineHeight: "1.7" }],
        h4: ["1.125rem", { lineHeight: "1.35", fontWeight: "700" }],
        h3: ["1.375rem", { lineHeight: "1.3", fontWeight: "700" }],
        h2: ["1.75rem", { lineHeight: "1.2", fontWeight: "700" }],
        h1: ["2.5rem", { lineHeight: "1.08", letterSpacing: "-0.015em", fontWeight: "800" }],
        display: ["3.25rem", { lineHeight: "1.02", letterSpacing: "-0.02em", fontWeight: "900" }],
      },
      borderRadius: {
        xl2: "1.125rem",
        "4xl": "2rem",
        "5xl": "2.75rem",
        blob: "42% 58% 62% 38% / 48% 42% 58% 52%",
      },
      boxShadow: {
        // Tinted to the palette (plum/mauve), never flat gray.
        soft: "0 2px 10px -3px rgba(60, 32, 64, 0.10)",
        card: "0 10px 30px -12px rgba(114, 88, 115, 0.22)",
        lift: "0 22px 48px -16px rgba(114, 88, 115, 0.34)",
        peach: "0 12px 26px -8px rgba(201, 127, 63, 0.40)",
        "peach-sm": "0 6px 14px -6px rgba(201, 127, 63, 0.45)",
        plum: "0 14px 30px -10px rgba(42, 23, 48, 0.45)",
        "inner-soft": "inset 0 1px 0 0 rgba(255, 255, 255, 0.6)",
      },
      backgroundImage: {
        "hero-wash":
          "radial-gradient(120% 120% at 15% 0%, #FAF3F6 0%, #F2E4E8 42%, #E7E1F0 100%)",
        "peach-cta": "linear-gradient(135deg, #F5D2B4 0%, #F2CAA7 45%, #E9B084 100%)",
        "plum-panel": "linear-gradient(140deg, #4A2A50 0%, #3C2040 55%, #2A1730 100%)",
        "card-sheen": "linear-gradient(180deg, #FFFFFF 0%, #FCF7F9 100%)",
        "blush-fade": "linear-gradient(180deg, #F2E4E8 0%, #FAF3F6 100%)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "translateY(14px) scale(0.98)" },
          "60%": { opacity: "1" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "bar-grow": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(3deg)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-16px)" },
        },
        "paw-bounce": {
          "0%, 80%, 100%": { transform: "translateY(0) scale(0.9)", opacity: "0.45" },
          "40%": { transform: "translateY(-10px) scale(1)", opacity: "1" },
        },
        wag: {
          "0%, 100%": { transform: "rotate(-8deg)" },
          "50%": { transform: "rotate(8deg)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.4s ease-out both",
        "pop-in": "pop-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        "bar-grow": "bar-grow 0.9s cubic-bezier(0.22, 1, 0.36, 1) both",
        float: "float 6s ease-in-out infinite",
        "float-slow": "float-slow 8s ease-in-out infinite",
        "paw-bounce": "paw-bounce 1.4s ease-in-out infinite",
        wag: "wag 0.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
