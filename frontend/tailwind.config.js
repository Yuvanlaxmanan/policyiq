/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#10110F',
          surface: '#191B18',
          elevated: '#22251F',
          border: '#2C3028',
          text: '#F5F4ED',
          muted: '#A3A69A',
        },
        light: {
          bg: '#FAF9F5',
          surface: '#F1EFEA',
          elevated: '#FFFFFF',
          border: '#E2DFD8',
          text: '#191B18',
          muted: '#686B60',
        },
        brand: {
          lime: '#C5F36B',
          limeHover: '#B2E552',
          coral: '#FF8066',
          lavender: '#B6A0FF',
        }
      },
      fontFamily: {
        sans: ['Inter', 'DM Sans', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
