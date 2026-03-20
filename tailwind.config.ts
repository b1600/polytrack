import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0072B2',
        secondary: '#E69F00',
        accent: '#009E73',
        sky: '#56B4E9',
        warn: '#D55E00',
        bg: '#F4F6F9',
        surface: '#FFFFFF',
        text: '#1A1A2E',
      },
    },
  },
  plugins: [],
}

export default config
