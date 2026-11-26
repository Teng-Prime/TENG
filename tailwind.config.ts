import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-bg':     '#05070B',
        'brand-navy':   '#080D18',
        'brand-dark':   '#101522',
        'brand-blue':   '#1677FF',
        'brand-cyan':   '#00D9FF',
        'brand-purple': '#855CFF',
        'brand-white':  '#F5F7FF',
      },
      fontFamily: {
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        sans:    ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial':          'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':           'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-brand':           'linear-gradient(135deg, #1677FF 0%, #00D9FF 50%, #855CFF 100%)',
        'gradient-brand-reverse':   'linear-gradient(135deg, #855CFF 0%, #00D9FF 50%, #1677FF 100%)',
        'gradient-dark':            'linear-gradient(180deg, #05070B 0%, #080D18 50%, #101522 100%)',
        'gradient-glow-blue':       'radial-gradient(ellipse at center, rgba(22,119,255,0.3) 0%, transparent 70%)',
        'gradient-glow-cyan':       'radial-gradient(ellipse at center, rgba(0,217,255,0.3) 0%, transparent 70%)',
        'gradient-glow-purple':     'radial-gradient(ellipse at center, rgba(133,92,255,0.3) 0%, transparent 70%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 20px rgba(22,119,255,0.5)' },
          '50%':      { opacity: '0.7', boxShadow: '0 0 40px rgba(0,217,255,0.8), 0 0 80px rgba(22,119,255,0.4)' },
        },
        'rotate-slow': {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '10%':      { opacity: '0.9' },
          '20%':      { opacity: '1' },
          '30%':      { opacity: '0.85' },
          '40%':      { opacity: '1' },
          '50%':      { opacity: '0.95' },
          '60%':      { opacity: '1' },
          '70%':      { opacity: '0.9' },
          '80%':      { opacity: '1' },
          '90%':      { opacity: '0.88' },
        },
        scanline: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'gradient-shift': {
          '0%':   { backgroundPosition: '0% 50%' },
          '50%':  { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        'text-shimmer': {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-left': {
          '0%':   { opacity: '0', transform: 'translateX(-30px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'fade-in-right': {
          '0%':   { opacity: '0', transform: 'translateX(30px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%':   { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'spin-slow': {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'bounce-subtle': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        'glow-pulse': {
          '0%, 100%': { textShadow: '0 0 10px rgba(0,217,255,0.5)' },
          '50%':      { textShadow: '0 0 30px rgba(0,217,255,1), 0 0 60px rgba(22,119,255,0.5)' },
        },
      },
      animation: {
        'float':          'float 6s ease-in-out infinite',
        'float-slow':     'float 8s ease-in-out infinite',
        'float-fast':     'float 4s ease-in-out infinite',
        'pulse-glow':     'pulse-glow 2s ease-in-out infinite',
        'rotate-slow':    'rotate-slow 20s linear infinite',
        'rotate-medium':  'rotate-slow 10s linear infinite',
        'flicker':        'flicker 3s ease-in-out infinite',
        'scanline':       'scanline 8s linear infinite',
        'gradient-shift': 'gradient-shift 4s ease infinite',
        'text-shimmer':   'text-shimmer 3s linear infinite',
        'fade-in':        'fade-in 0.6s ease-out forwards',
        'fade-in-left':   'fade-in-left 0.6s ease-out forwards',
        'fade-in-right':  'fade-in-right 0.6s ease-out forwards',
        'scale-in':       'scale-in 0.5s ease-out forwards',
        'spin-slow':      'spin-slow 15s linear infinite',
        'bounce-subtle':  'bounce-subtle 2s ease-in-out infinite',
        'glow-pulse':     'glow-pulse 2s ease-in-out infinite',
      },
      boxShadow: {
        'glow-blue':   '0 0 20px rgba(22,119,255,0.5), 0 0 40px rgba(22,119,255,0.2)',
        'glow-cyan':   '0 0 20px rgba(0,217,255,0.5), 0 0 40px rgba(0,217,255,0.2)',
        'glow-purple': '0 0 20px rgba(133,92,255,0.5), 0 0 40px rgba(133,92,255,0.2)',
        'inner-glow':  'inset 0 0 30px rgba(22,119,255,0.1)',
        'card':        '0 4px 24px rgba(0,0,0,0.4), 0 0 1px rgba(255,255,255,0.05)',
        'card-hover':  '0 8px 48px rgba(0,0,0,0.6), 0 0 1px rgba(0,217,255,0.3)',
      },
      borderRadius: {
        'xl2': '1.25rem',
        'xl3': '1.5rem',
      },
      transitionTimingFunction: {
        'bounce-in':  'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'smooth':     'cubic-bezier(0.4, 0, 0.2, 1)',
        'spring':     'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      backdropBlur: {
        xs: '2px',
      },
      screens: {
        '3xl': '1920px',
      },
    },
  },
  plugins: [],
};

export default config;
