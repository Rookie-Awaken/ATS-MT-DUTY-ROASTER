/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Military / Air Force Ops Dashboard palette
        olive: {
          950: '#1a1d10',
          900: '#242817',
          800: '#333a1f',
          700: '#454e2a',
          600: '#5a6636',
          500: '#707d45'
        },
        ops: {
          black: '#0d0f0a',
          panel: '#161810',
          panel2: '#1e2116',
          border: '#3a3f27'
        },
        gold: {
          400: '#e8c766',
          500: '#d4af37',
          600: '#b8942c'
        }
      },
      fontFamily: {
        display: ['"Oswald"', '"Bebas Neue"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Courier New"', 'monospace'],
        body: ['"Inter"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        panel: '0 4px 20px rgba(0,0,0,0.45)',
        gold: '0 0 0 1px rgba(212,175,55,0.35)'
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(212,175,55,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.05) 1px, transparent 1px)"
      },
      backgroundSize: {
        grid: '24px 24px'
      }
    }
  },
  plugins: []
};
