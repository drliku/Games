/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Brand: The Brain Maze — coral (#F37064) and navy (#243056), Saira Condensed lettering.
      fontFamily: {
        display: ['"Saira Condensed"', '"Arial Narrow"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        paper: { DEFAULT: '#FBF8F5', dark: '#141A33' },
        ink: { DEFAULT: '#243056', soft: '#5A6283', dark: '#F4F1EC', softdark: '#A9B0CC' },
        line: { DEFAULT: '#EAE3DD', dark: '#2B3561' },
        card: { DEFAULT: '#FFFFFF', dark: '#1B2244' },
        accent: { DEFAULT: '#F37064', deep: '#E25A4D', soft: '#FDE6E2', dark: '#F58A7E' },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(36,48,86,0.05), 0 8px 24px -12px rgba(36,48,86,0.16)',
        lift: '0 2px 4px rgba(36,48,86,0.06), 0 18px 40px -16px rgba(36,48,86,0.28)',
      },
    },
  },
  plugins: [],
};
