import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        background: '#f5f2eb',
        foreground: '#111111',
        panel: '#fffaf2',
        muted: '#6f6a60',
        border: '#e6dccd',
        accent: '#0f766e',
        accentSoft: '#d6f0ec'
      },
      boxShadow: {
        soft: '0 18px 50px rgba(17, 17, 17, 0.08)'
      }
    }
  },
  plugins: []
};

export default config;
