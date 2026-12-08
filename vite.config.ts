import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss, { type Config as TailwindConfig } from 'tailwindcss';
import autoprefixer from 'autoprefixer';

const tailwindConfig: TailwindConfig = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        cobalt: {
          50: '#eef5fb',
          100: '#d6e6f5',
          500: '#1d6fb8',
          600: '#0f4c81',
          700: '#0b3a63',
          800: '#092d4d',
          900: '#062038'
        },
        verified: {
          50: '#ecfdf5',
          100: '#d1fae5',
          500: '#10b981',
          600: '#0d9488',
          700: '#0f766e'
        }
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)',
        elevated: '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)'
      }
    }
  },
  plugins: []
};

export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || './',
  css: {
    postcss: {
      plugins: [tailwindcss(tailwindConfig), autoprefixer()]
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
