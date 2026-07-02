/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      borderRadius: {
        xl: 'calc(var(--radius) + 4px)',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      // Colors are driven by Telegram theme params (set as "R G B" triplets on
      // :root by useTelegramTheme). rgb(... / <alpha-value>) keeps opacity utils working.
      colors: {
        background: 'rgb(var(--app-bg) / <alpha-value>)',
        foreground: 'rgb(var(--app-text) / <alpha-value>)',
        card: {
          DEFAULT: 'rgb(var(--app-section-bg) / <alpha-value>)',
          foreground: 'rgb(var(--app-text) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'rgb(var(--app-section-bg) / <alpha-value>)',
          foreground: 'rgb(var(--app-text) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'rgb(var(--app-button) / <alpha-value>)',
          foreground: 'rgb(var(--app-button-text) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--app-secondary-bg) / <alpha-value>)',
          foreground: 'rgb(var(--app-text) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--app-secondary-bg) / <alpha-value>)',
          foreground: 'rgb(var(--app-hint) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--app-secondary-bg) / <alpha-value>)',
          foreground: 'rgb(var(--app-text) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'rgb(var(--app-destructive) / <alpha-value>)',
          foreground: 'rgb(255 255 255 / <alpha-value>)',
        },
        link: 'rgb(var(--app-link) / <alpha-value>)',
        border: 'rgb(var(--app-separator) / <alpha-value>)',
        input: 'rgb(var(--app-separator) / <alpha-value>)',
        ring: 'rgb(var(--app-link) / <alpha-value>)',
      },
      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
        spin: { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
