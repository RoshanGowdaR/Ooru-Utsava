/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#a23a00',
          container: '#cb4a00',
          light: '#ffdbcb',
          dark: '#782a00',
        },
        secondary: {
          DEFAULT: '#a13c46',
          container: '#ffd9dc',
          dark: '#82242e',
        },
        tertiary: {
          DEFAULT: '#006860',
          container: '#9af2e6',
          dark: '#004f49',
        },
        surface: {
          DEFAULT: '#fff8f5',
          low: '#fcf2ed',
          high: '#f7ece6',
          bright: '#ffffff',
          variant: '#f4ded5',
        },
        'on-surface': {
          DEFAULT: '#201b18',
          variant: '#52433e',
        },
        outline: {
          DEFAULT: '#84746f',
          variant: '#d7c2bb',
        },
      },
      fontFamily: {
        headline: ['Epilogue', 'serif', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'card': '0.75rem',
        'pill': '9999px',
      },
      boxShadow: {
        'subtle': '0 2px 8px -2px rgba(162, 58, 0, 0.08), 0 4px 16px -4px rgba(32, 27, 24, 0.06)',
        'elevated': '0 8px 24px -4px rgba(162, 58, 0, 0.12), 0 4px 12px -2px rgba(32, 27, 24, 0.08)',
      },
    },
  },
  plugins: [],
}
