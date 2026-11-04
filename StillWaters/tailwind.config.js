/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Brain is the brand display face (The Brain Maze); Inter is kept for long-form reading text
        sans: ['Brain', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Brain', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        coral: {
          50: '#fef1ef', 100: '#fde0dc', 200: '#fbc3bc', 300: '#f8a097', 400: '#f5847a',
          500: '#F37064', 600: '#dd5a4e', 700: '#b8463c', 800: '#8f362f', 900: '#6b2a25',
        },
        navy: {
          50: '#eef0f6', 100: '#d9deec', 200: '#b3bcd8', 300: '#8593bd', 400: '#56679d',
          500: '#3a4a7d', 600: '#2c3a69', 700: '#243056', 800: '#1e2849', 900: '#18203c', 950: '#10162b',
        },
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        rise: { from: { opacity: '0', transform: 'translateY(12px) scale(0.98)' }, to: { opacity: '1', transform: 'none' } },
        'slide-in': { from: { opacity: '0', transform: 'translateX(24px)' }, to: { opacity: '1', transform: 'none' } },
        toast: { from: { opacity: '0', transform: 'translateY(-8px)' }, to: { opacity: '1', transform: 'none' } },
        'pulse-soft': { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.05)' } },
        'ping-slow': { '0%': { transform: 'scale(0.6)', opacity: '0.9' }, '100%': { transform: 'scale(1.6)', opacity: '0' } },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out both',
        rise: 'rise 0.35s cubic-bezier(.2,.8,.2,1) both',
        'slide-in': 'slide-in 0.3s cubic-bezier(.2,.8,.2,1) both',
        toast: 'toast 0.3s ease-out both',
        'pulse-soft': 'pulse-soft 0.8s ease-in-out infinite',
        'ping-slow': 'ping-slow 1s ease-out infinite',
      },
    },
  },
  plugins: [],
};
