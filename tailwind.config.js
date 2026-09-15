/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/renderer/src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: '#ffffff',
        panel: '#fafafa',
        'panel-subtle': '#f4f4f5',
        border: '#e4e4e7',
        'border-subtle': '#f4f4f5',
        accent: {
          DEFAULT: '#18181b',
          hover: '#27272a',
          light: '#3f3f46'
        },
        git: {
          added: '#059669',
          modified: '#d97706',
          deleted: '#e11d48',
          untracked: '#7c3aed',
          staged: '#2563eb'
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Menlo', 'Consolas', 'monospace']
      }
    }
  },
  plugins: []
};
