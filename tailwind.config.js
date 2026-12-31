/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Palette taken from www.driver1k000.es (Blocksy theme)
        brand: {
          yellow: '#ffcd05',
          amber: '#fcb424',
          ink: '#0a0500',
          text: '#504e4a',
          mist: '#edeff2',
          snow: '#f9fafb',
          footer: '#181818',
        },
      },
      fontFamily: {
        sans: ['var(--font-open-sans)', 'Open Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
