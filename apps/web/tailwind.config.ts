import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef9f7',
          100: '#ccefe8',
          500: '#0f766e',
          700: '#115e59',
        },
      },
    },
  },
  plugins: [],
};

export default config;
