import type { Config } from 'tailwindcss'

export default {
  content: ['./src/**/*.{ts,tsx}', './shared/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        devforge: {
          bg: '#0A0A0A',
          surface: '#111111',
          elevated: '#1A1A1A',
          border: '#222222',
          'border-subtle': '#1E1E1E',
          'text-muted': '#666666',
          'text-secondary': '#888888',
          text: '#F5F5F5',
          accent: '#E8F4FD',
          'accent-dim': 'rgba(232,244,253,0.3)',
          'sidebar-bg': '#0D0D0D',
          'sidebar-hover': '#161616',
          'sidebar-active': '#1C1C1C',
          'section-label': '#444444'
        },
        traffic: {
          red: '#FF5F57',
          yellow: '#FFBD2E',
          green: '#28C840'
        },
        level: {
          error: '#FF5F57',
          warn: '#FFBD2E',
          info: '#888888',
          debug: '#555555'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace']
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '14px', letterSpacing: '0.05em' }],
        'xs': ['11px', { lineHeight: '16px' }],
        'sm': ['13px', { lineHeight: '18px' }],
        'base': ['13px', { lineHeight: '20px' }],
        'md': ['15px', { lineHeight: '22px' }],
        'lg': ['20px', { lineHeight: '28px' }]
      },
      spacing: {
        '0.5': '2px',
        '1': '4px',
        '1.5': '6px',
        '2': '8px',
        '2.5': '10px',
        '3': '12px',
        '3.5': '14px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '7': '28px',
        '8': '32px',
        '9': '36px',
        '10': '40px',
        '11': '44px',
        '12': '48px'
      },
      borderRadius: {
        md: '6px',
        lg: '8px'
      },
      animation: {
        'fade-in': 'fadeIn 150ms ease-out',
        'slide-up': 'slideUp 200ms ease-out'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      }
    }
  },
  plugins: []
} satisfies Config
