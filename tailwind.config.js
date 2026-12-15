/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F5',
        parchment: '#F3EFE8',
        navy: {
          DEFAULT: '#16263B',
          light: '#223754',
          dark: '#0E1928',
        },
        gold: {
          DEFAULT: '#C59B27',
          light: '#D9B650',
          dark: '#9E7A19',
        },
      },
      fontFamily: {
        serif: ['"Lora"', '"PT Serif"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', '"PT Serif"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        book: '0 24px 48px -12px rgba(22, 38, 59, 0.28), 0 8px 20px -6px rgba(22, 38, 59, 0.16)',
        card: '0 4px 24px -4px rgba(22, 38, 59, 0.06)',
      },
    },
  },
  plugins: [],
};
