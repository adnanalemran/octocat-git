/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/renderer/src/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#090a0f',
        panel: '#10121a',
        'panel-subtle': '#141724',
        border: '#232738',
        'border-subtle': '#1a1d2d',
        accent: {
          DEFAULT: '#6366f1',
          hover: '#4f46e5',
          light: '#818cf8',
          glow: 'rgba(99, 102, 241, 0.15)'
        },
        git: {
          added: '#10b981',
          modified: '#f59e0b',
          deleted: '#f43f5e',
          untracked: '#a855f7',
          staged: '#38bdf8'
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Menlo', 'Consolas', 'monospace']
      },
      boxShadow: {
        glow: '0 0 20px -5px rgba(99, 102, 241, 0.25)',
        'glow-sm': '0 0 10px -2px rgba(99, 102, 241, 0.2)'
      }
    }
  },
  plugins: []
};
