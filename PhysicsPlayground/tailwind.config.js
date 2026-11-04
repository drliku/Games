/** @type {import('tailwindcss').Config} */
// Brand: The Brain Maze — coral (#F2766B) on warm white, with deep navy (#23305A) ink.
// The accent ("indigo") and neutral ("slate") scales are remapped so every component follows the brand.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        indigo: {
          50: '#FFF1EF',
          100: '#FFE1DD',
          200: '#FFC7C0',
          300: '#FCA79D',
          400: '#F78C81',
          500: '#F2766B',
          600: '#E25C50',
          700: '#C2463C',
          800: '#9C3930',
          900: '#7D302A',
        },
        slate: {
          50: '#F7F6F9',
          100: '#EFEDF3',
          200: '#E0DEE8',
          300: '#C2C3D4',
          400: '#9297B0',
          500: '#6A708E',
          600: '#4C5374',
          700: '#363F64',
          800: '#23305A',
          900: '#1A2446',
        },
        navy: '#23305A',
        coral: '#F2766B',
      },
      fontFamily: {
        sans: ['Saira', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Oxanium', 'Saira', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(35,48,90,0.05), 0 4px 16px rgba(35,48,90,0.07)',
        float: '0 2px 6px rgba(35,48,90,0.07), 0 12px 32px rgba(35,48,90,0.12)',
      },
    },
  },
  plugins: [],
};
