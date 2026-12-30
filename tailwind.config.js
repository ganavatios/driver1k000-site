/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#2d9e4e',
          blue: '#2E87AC',
          navy: {
            DEFAULT: '#0b2545',
            700: '#13315c',
            500: '#1d4e89',
            100: '#dfe6f0',
            50: '#f2f5f9',
          },
          gold: {
            DEFAULT: '#c9a24b',
            light: '#e8c872',
            dark: '#8f6d1f',
          },
          silver: '#c8d0da',
        },
      },
    },
  },
  plugins: [],
}
