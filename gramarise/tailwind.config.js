/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#16a34a",
        secondary: "#14b8a6",
        dark: "#1f2937",
        light: "#f3f4f6",
      }
    },
  },
  plugins: [],
}
