/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50:  '#f3f7f2',
          100: '#e3ede0',
          200: '#c6dcc1',
          300: '#9cc294',
          400: '#6fa365',
          500: '#4d8642',
          600: '#3a6b32',
          700: '#2f5429',
          800: '#274422',
          900: '#1f3a1d',
          950: '#0f1f0e',
        },
        cream: {
          50:  '#fdfcf7',
          100: '#f9f6ec',
          200: '#f1ead4',
          300: '#e6dab3',
        },
        clay: {
          400: '#c47d4d',
          500: '#a8623b',
          600: '#8c4f30',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'verdant-gradient': 'linear-gradient(135deg, #c6dcc1 0%, #f1ead4 50%, #e6dab3 100%)',
      },
    },
  },
  plugins: [],
};
