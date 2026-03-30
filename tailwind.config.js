/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,css}'],
  theme: {
    extend: {
      colors: {
        primary: '#9B1F3D',
        accent: '#D4A84B',
        fondos: '#F8F9FA',
        sombras: '#5C0D24',
      },
    },
  },
  plugins: [],
};
