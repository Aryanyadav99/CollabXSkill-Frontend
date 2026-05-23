/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: "#7c3aed",
        darkBg: "#f1ebff",
        darkCard: "rgba(255, 255, 255, 0.72)",
        premiumCard: "rgba(255, 255, 255, 0.7)",
        premiumGlass: "rgba(255, 255, 255, 0.55)",
        neonBlue: "#38bdf8",
        neonPink: "#e879f9",
        neonPurple: "#8b5cf6",
      },
      boxShadow: {
        glow: "0 18px 60px rgba(124, 58, 237, 0.16)",
        pinkGlow: "0 18px 60px rgba(232, 121, 249, 0.12)",
      },
    },
  },
  plugins: [],
};
