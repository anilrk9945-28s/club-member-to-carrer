/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cc: {
          bg: '#0f1117',
          secondary: '#111827',
          accent: '#fbcfe8',
          accentText: '#011d17',
          purple: '#A78BFA',
          teal: '#2DD4BF',
          darkTeal: '#044e3b',
          blue: '#0b4f8a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        nav: ['Manrope', 'sans-serif'],
        heading: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
