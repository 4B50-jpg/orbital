import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Core Deep Space Surfaces
        obsidian: '#05070F',
        cosmos: '#090D1C',
        nebula: '#111833',
        stardust: '#1E294B',

        // Primary Accents
        cyanGlow: {
          DEFAULT: '#00F5D4',
          dim: 'rgba(0, 245, 212, 0.15)',
          bright: '#66FFEA',
        },
        violetGlow: {
          DEFAULT: '#7B2CBF',
          dim: 'rgba(123, 44, 191, 0.2)',
          bright: '#9D4EDD',
        },
        solarGlow: {
          DEFAULT: '#FF6D00',
          dim: 'rgba(255, 109, 0, 0.18)',
          bright: '#FF9E00',
        },
      },

      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },

      backgroundImage: {
        // Atmospheric Radial & Mesh Gradients
        'cosmic-radial':
          'radial-gradient(circle at 50% 0%, rgba(123, 44, 191, 0.18) 0%, rgba(9, 13, 28, 0.4) 45%, #05070F 100%)',
        'horizon-glow':
          'radial-gradient(ellipse at bottom, rgba(0, 245, 212, 0.15), transparent 70%)',
        'glass-gradient':
          'linear-gradient(135deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.01) 100%)',
        // Subtle Coordinate Grid for Maps & Telemetry Panels
        'star-grid':
          'linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)',
      },

      backgroundSize: {
        'grid-sm': '24px 24px',
        'grid-lg': '64px 64px',
      },

      boxShadow: {
        'glow-cyan': '0 0 20px -2px rgba(0, 245, 212, 0.35), 0 0 8px -2px rgba(0, 245, 212, 0.2)',
        'glow-violet': '0 0 25px -4px rgba(123, 44, 191, 0.45)',
        'glow-solar': '0 0 20px -2px rgba(255, 109, 0, 0.4)',
        'glass-inset': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08)',
      },

      animation: {
        'pulse-slow': 'pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 28s linear infinite',
        'spin-reverse-slow': 'spin-reverse 36s linear infinite',
        orbit: 'orbit 14s linear infinite',
        'radar-ping': 'radar-ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      },

      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'spin-reverse': {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
        orbit: {
          '0%': { transform: 'rotate(0deg) translateX(60px) rotate(0deg)' },
          '100%': { transform: 'rotate(360deg) translateX(60px) rotate(-360deg)' },
        },
        'radar-ping': {
          '0%': { transform: 'scale(0.8)', opacity: '0.8' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [
    // Custom HUD & Glassmorphism Utility Classes
    plugin(function ({ addUtilities }) {
      addUtilities({
        '.hud-panel': {
          backgroundColor: 'rgba(9, 13, 28, 0.72)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08), 0 8px 32px rgba(0, 0, 0, 0.45)',
        },
        '.text-glow-cyan': {
          textShadow: '0 0 14px rgba(0, 245, 212, 0.55)',
        },
        '.text-glow-solar': {
          textShadow: '0 0 14px rgba(255, 109, 0, 0.55)',
        },
        '.tabular-telemetry': {
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: '0.04em',
        },
      });
    }),
  ],
};
