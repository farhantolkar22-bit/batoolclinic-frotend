/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clinic: {
          dark: '#0B2B22',      // Deepest Forest
          primary: '#235347',   // Primary Theme Brand Green
          light: '#8EB69B',     // Soft Sage Green
          tint: '#DAF1DE',      // Light Mint Tint
          bg: '#F7FAF8',        // Clean Hospital / Clinic Background
          red: '#D62A2A',       // Logo Accent Red
          redSoft: '#FDF2F2',   // Soft Red for badges & alerts
        }
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'serif']
      }
    },
  },
  plugins: [],
}

