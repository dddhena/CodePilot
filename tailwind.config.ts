import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/renderer/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ide: {
          bg: '#0d0f14',
          surface: '#13161e',
          elevated: '#181c26',
          panel: '#11141b',
          border: '#232836',
          'border-subtle': '#1c202c',
          text: '#e6eaf2',
          muted: '#8d96aa',
          subtle: '#5e677a',
          accent: '#6366f1',
          'accent-hover': '#7578f8',
          purple: '#8b5cf6',
          blue: '#3b82f6',
          success: '#10b981',
          warning: '#f59e0b',
          danger: '#ef4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Cascadia Code', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
