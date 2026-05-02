/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', 'cursive'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        carbon: {
          950: '#050608',
          900: '#0a0c10',
          800: '#111318',
          700: '#1a1d24',
          600: '#242830',
        },
        neon: {
          green: '#00ff87',
          cyan: '#00d4ff',
          orange: '#ff6b2b',
        },
      },
    },
  },
  plugins: [],
}
