/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fredoka"', '"Nunito"', 'system-ui', 'sans-serif'],
        body: ['"Nunito"', 'system-ui', 'sans-serif'],
      },
      colors: {
        quest: {
          blue: '#2563EB',
          electric: '#3B82F6',
          sky: '#38BDF8',
          purple: '#7C3AED',
          violet: '#8B5CF6',
          orange: '#F97316',
          amber: '#FB923C',
          yellow: '#FACC15',
          sun: '#FDE047',
          coral: '#FF6B6B',
          pink: '#FB7185',
          turquoise: '#14B8A6',
          mint: '#2DD4BF',
          cream: '#FFFBF2',
          cloud: '#F0F9FF',
          ink: '#1E293B',
        },
      },
      boxShadow: {
        card: '0 10px 28px -8px rgba(37, 99, 235, 0.16), 0 4px 12px -4px rgba(15, 23, 42, 0.08)',
        'card-hover': '0 18px 36px -10px rgba(124, 58, 237, 0.24), 0 8px 18px -6px rgba(15, 23, 42, 0.12)',
        game: '0 6px 0 0 rgba(30, 41, 59, 0.14)',
        'btn-blue': '0 5px 0 0 #1D4ED8',
        'btn-orange': '0 5px 0 0 #C2410C',
        'btn-purple': '0 5px 0 0 #5B21B6',
        'btn-teal': '0 5px 0 0 #0F766E',
        'btn-coral': '0 5px 0 0 #E11D48',
        'btn-yellow': '0 5px 0 0 #CA8A04',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(4deg)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-18px) rotate(-6deg)' },
        },
        bouncePop: {
          '0%': { transform: 'scale(0.82)', opacity: '0' },
          '65%': { transform: 'scale(1.06)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        shine: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.92)', opacity: '0.85' },
          '70%': { transform: 'scale(1.35)', opacity: '0' },
          '100%': { transform: 'scale(1.35)', opacity: '0' },
        },
        confettiFall: {
          '0%': { transform: 'translateY(-20px) rotate(0deg) scale(1)', opacity: '1' },
          '100%': { transform: 'translateY(260px) rotate(540deg) scale(0.7)', opacity: '0' },
        },
        chestShake: {
          '0%, 100%': { transform: 'rotate(0deg) scale(1)' },
          '20%': { transform: 'rotate(-6deg) scale(1.05)' },
          '40%': { transform: 'rotate(6deg) scale(1.08)' },
          '60%': { transform: 'rotate(-4deg) scale(1.06)' },
          '80%': { transform: 'rotate(4deg) scale(1.04)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        float: 'float 3.6s ease-in-out infinite',
        'float-slow': 'floatSlow 5s ease-in-out infinite',
        'bounce-pop': 'bouncePop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        wiggle: 'wiggle 1.8s ease-in-out infinite',
        shine: 'shine 3s linear infinite',
        'pulse-ring': 'pulseRing 2s ease-out infinite',
        'chest-shake': 'chestShake 0.65s ease-in-out infinite',
        'slide-up': 'slideUp 0.35s ease-out forwards',
        confetti: 'confettiFall 1.6s ease-in forwards',
      },
    },
  },
  plugins: [],
};
