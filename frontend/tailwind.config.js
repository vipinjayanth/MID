/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  safelist: [
    "bg-brand-50", "bg-brand-600", "text-brand-800", "text-brand-500", "text-brand-600", "border-brand-200",
    "bg-emerald-50", "bg-emerald-600", "text-emerald-800", "text-emerald-500", "text-emerald-600", "border-emerald-200",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6ff",
          100: "#d9ecff",
          200: "#bcdcff",
          300: "#8ec4ff",
          400: "#59a3ff",
          500: "#3182f6",
          600: "#1d63e0",
          700: "#194fb5",
          800: "#1a4291",
          900: "#1a3972",
        },
        accent: {
          50: "#fff7ed",
          100: "#ffedd4",
          200: "#ffd8a8",
          300: "#ffbb70",
          400: "#ff9738",
          500: "#ff7a12",
          600: "#f05e08",
          700: "#c74609",
          800: "#9e380f",
          900: "#7f3010",
        },
      },
      fontFamily: {
        sans: ["Inter", "Segoe UI", "system-ui", "sans-serif"],
        display: ["Sora", "Inter", "system-ui", "sans-serif"],
        arabic: ["Cairo", "Tahoma", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "slide-up": "slideUp 0.5s ease-out forwards",
        "scale-in": "scaleIn 0.3s ease-out forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        slideUp: {
          "0%": { opacity: 0, transform: "translateY(24px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: 0, transform: "scale(0.95)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
};
