/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#462D81',
          secondary: '#6F55B5',
          accent: '#A78BFA',
          bg: '#F8F7FC',
          text: '#191626',
        },
        state: {
          success: '#16845B',
          warning: '#B7791F',
          error: '#C03945',
        },
        zaad: '#008751',
        edahab: '#E31B23',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
