/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#CC7722", // Rich copper / Bronze hue
        "primary-hover": "#e68a2e", // Slightly lighter for hover states
        "background-dark": "#121212", // Deep almost pure black
        "surface-dark": "#1E1E1E", // Subtle contrast from pure black
        "border-dark": "#332a22", // Dark brown/copper tint border
        "text-dim": "#D4C7B5", // Light tan
        "text-muted": "#8A8175", // Darker tan for less important text
      },
      fontFamily: {
        "display": ["Spline Sans", "sans-serif"],
      },
      borderRadius: {
        "DEFAULT": "1rem",
        "lg": "2rem",
        "xl": "3rem",
        "full": "9999px",
      },
      dropShadow: {
        "glow-primary": "0 0 15px rgba(204, 119, 34, 0.3)",
        "glow-primary-strong": "0 0 30px rgba(204, 119, 34, 0.5)",
      },
      boxShadow: {
        "glow-card": "0 0 40px -10px rgba(204, 119, 34, 0.15)",
        "glow-card-hover": "0 0 60px -10px rgba(204, 119, 34, 0.25)",
        "glow-badge": "0 4px 12px rgba(204, 119, 34, 0.4)",
        "glow-button": "0 4px 20px rgba(204, 119, 34, 0.3)",
        "glow-button-hover": "0 6px 30px rgba(204, 119, 34, 0.5)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        shimmer: "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/container-queries"),
  ],
}
