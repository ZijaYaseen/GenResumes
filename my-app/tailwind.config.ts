// tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx,js,jsx}', './components/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        lightPurple: 'var(--color-lightPurple)',
        darkPurple: 'var(--color-darkPurple)',
        white: 'var(--color-white)'
      },
      fontFamily: {
         body: ['var(--font-body)'],
         heading: ['var(--font-heading)'],
      },
    },
  },
  plugins: [],
}

export default config;
