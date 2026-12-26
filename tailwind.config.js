/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vanilla: '#FFFBEB',
        chili: '#E11D48',
        mango: '#F59E0B',
        mint: '#059669',
        espresso: '#1C1917',
      },
      fontFamily: {
        display: ['"Outfit"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px -12px rgba(28, 25, 23, 0.10)',
        pop: '0 12px 32px -10px rgba(225, 29, 72, 0.28)',
      },
    },
  },
  plugins: [],
};
