/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#e7fff4',
          100: '#c8ffe6',
          200: '#93ffd0',
          300: '#54f7b1',
          400: '#16e79a',
          500: '#00c77f',   // ana
          600: '#00a26a',
          700: '#007d55',
          800: '#035f43',
          900: '#064c37',
        },
      },
      boxShadow: {
        card: '0 8px 30px rgba(0,0,0,.25)',
      },
    },
  },
  plugins: [],
};
