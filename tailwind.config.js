/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f5f5f5',
          100: '#e8e8e8',
          200: '#d0d0d0',
          400: '#888888',
          500: '#555555',
          600: '#ffffff',
          700: '#e0e0e0',
          800: '#cccccc',
          900: '#aaaaaa',
        },
        ink: {
          50:  '#f5f5f5',
          100: '#e8e8e8',
          200: '#2a2a2a',
          300: '#222222',
          400: '#1a1a1a',
          500: '#141414',
          600: '#0f0f0f',
          700: '#0a0a0a',
          800: '#050505',
          900: '#000000',
        },
      },
      fontFamily: {
        sans:  ['Inter', 'ui-sans-serif', 'system-ui'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        widest2: '0.25em',
      },
    },
  },
  plugins: [],
}
