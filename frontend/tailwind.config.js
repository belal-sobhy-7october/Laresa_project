/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        laresa: {
          cream: '#faf8f5',
          sand: '#e8e0d5',
          warm: '#c4a77d',
          brown: '#8b6914',
          cocoa: '#5c4033',
          gold: '#b8860b',
          mint: '#9cb4a0',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(92, 64, 51, 0.08)',
        'card': '0 2px 12px rgba(92, 64, 51, 0.06)',
        'card-hover': '0 8px 28px rgba(92, 64, 51, 0.12)',
        'glow': '0 0 20px rgba(139, 105, 20, 0.15)',
        'glow-strong': '0 0 24px rgba(139, 105, 20, 0.25)',
        'inner-glow': 'inset 0 0 20px rgba(139, 105, 20, 0.06)',
      },
      transitionDuration: {
        '250': '250ms',
        '350': '350ms',
      },
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'fade-in-up': 'fadeInUp 0.35s ease-out',
        'shimmer': 'shimmer 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translate(-50%, 8px)' },
          '100%': { opacity: '1', transform: 'translate(-50%, 0)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      scale: {
        'hover': '1.02',
        'active': '0.98',
      },
    },
  },
  plugins: [],
}
