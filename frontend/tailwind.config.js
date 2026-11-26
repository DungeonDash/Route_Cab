/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0f172a',
        brand: { 50: '#eff6ff', 100: '#dbeafe', 500: '#2563eb', 600: '#1d4ed8', 700: '#1e40af' },
        lime: { 400: '#bef264', 500: '#a3e635' },
      },
      boxShadow: { soft: '0 10px 35px rgba(15, 23, 42, 0.07)' },
    },
  },
  plugins: [],
};
