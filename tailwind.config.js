/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // The admin portal sits inside a `.dark` wrapper; the public site is light.
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        charcoal: '#111827',
        gold: {
          DEFAULT: '#F59E0B',
          light: '#FBBF24',
          dark: '#D97706',
          50: '#FFFBEB',
          100: '#FEF3C7',
        },
        concrete: '#64748B',
        mist: '#F3F4F6',
      },
      fontFamily: {
        heading: ['Montserrat', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16,24,40,.04), 0 4px 16px -4px rgba(16,24,40,.08)',
        lift: '0 2px 4px rgba(16,24,40,.04), 0 24px 48px -12px rgba(16,24,40,.18)',
        glow: '0 10px 30px -8px rgba(245,158,11,.55)',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        kenburns: { from: { transform: 'scale(1)' }, to: { transform: 'scale(1.12)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        shine: { from: { transform: 'translateX(-120%) skewX(-12deg)' }, to: { transform: 'translateX(220%) skewX(-12deg)' } },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        kenburns: 'kenburns 22s ease-out infinite alternate',
        float: 'float 6s ease-in-out infinite',
        shine: 'shine 1.2s ease-in-out',
      },
    },
  },
  plugins: [],
};
