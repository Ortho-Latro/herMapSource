/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        hermap: {
          deep: '#542C78',
          primary: '#7546A5',
          lavender: '#F2ECF8',
          dark: '#24202B',
          gray: '#F7F7FA',
          pink: '#D98BB5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Ethiopic', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(84, 44, 120, 0.08)',
        card: '0 1px 3px rgba(36, 32, 43, 0.06), 0 8px 24px -4px rgba(84, 44, 120, 0.07)',
      },
    },
  },
  plugins: [],
};
