/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3498db',
          600: '#2980b9',
          700: '#1d6fa5',
        },
        dark: '#2c3e50',
        muted: '#7f8c8d',
      },
    },
  },
  plugins: [],
};
