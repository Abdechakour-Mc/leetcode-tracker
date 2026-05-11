/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFAF4',
          100: '#FAF4E8',
          200: '#F4ECDB',
          300: '#EDE0C6',
        },
        ink: {
          900: '#141414',
          800: '#1F1F23',
          700: '#2E2E33',
          600: '#4A4A52',
          500: '#6B6B73',
          400: '#9A9AA1',
          300: '#C9C9CE',
        },
        sun: {
          DEFAULT: '#F5C842',
          soft: '#FBE7A8',
        },
        coral: {
          DEFAULT: '#E76F51',
          soft: '#FBD9CE',
        },
        mint: {
          DEFAULT: '#3FA67A',
          soft: '#CDEBDB',
        },
        sky: {
          DEFAULT: '#3F6CE7',
          soft: '#D6E0FB',
        },
        plum: {
          DEFAULT: '#7A4CC1',
          soft: '#E3D7F5',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        flat: '0 1px 0 0 rgba(20,20,20,0.04)',
      },
    },
  },
  plugins: [],
}
