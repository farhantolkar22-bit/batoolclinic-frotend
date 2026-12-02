/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clinic: {
          dark: '#0B2B22',
          primary: '#235347',
          light: '#8EB69B',
          tint: '#DAF1DE',
          bg: '#F7FAF8',
          red: '#D62A2A',
          redSoft: '#FDF2F2',
        }
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif']
      }
    },
  },
  plugins: [],
};
