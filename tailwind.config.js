/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Thème BMS Véhicule : anthracite + vert citron
        bg: '#0F120F',
        surface: '#161A15',
        raised: '#1F251D',
        abyss: '#080A08',
        ink: '#F2F5EC',
        accent: '#A8DD2C',
        accent2: '#5CB82E',
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        magnetic: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}
