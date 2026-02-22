/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ['class'],
    content: [
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Moroccan-inspired palette
                // Official Moroccan flag colors
                maGreen: {
                    50:  '#e6f2eb',
                    100: '#c2dece',
                    200: '#8fc2a7',
                    300: '#5ba67f',
                    400: '#2d8a5e',
                    500: '#006233', // Official Moroccan green
                    600: '#005529',
                    700: '#00471f',
                    800: '#003916',
                    900: '#002b0e',
                },
                maRed: {
                    50:  '#fce9ea',
                    100: '#f7c6c8',
                    200: '#ef8d91',
                    300: '#e55459',
                    400: '#d42029',
                    500: '#C1272D', // Official Moroccan red
                    600: '#a82228',
                    700: '#8e1d22',
                    800: '#74181c',
                    900: '#5a1216',
                },
                emerald: {
                    50: '#ecfdf5',
                    100: '#d1fae5',
                    200: '#a7f3d0',
                    300: '#6ee7b7',
                    400: '#34d399',
                    500: '#10b981',
                    600: '#059669',
                    700: '#047857',
                    800: '#065f46',
                    900: '#064e3b',
                    950: '#022c22',
                },
                gold: {
                    50: '#fffbeb',
                    100: '#fef3c7',
                    200: '#fde68a',
                    300: '#fcd34d',
                    400: '#fbbf24',
                    500: '#f59e0b',
                    600: '#d97706',
                    700: '#b45309',
                    800: '#92400e',
                    900: '#78350f',
                },
                surface: {
                    DEFAULT: '#0f1117',
                    card: '#1a1f2e',
                    border: '#252a3a',
                    muted: '#2d3548',
                },
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                arabic: ['"Noto Sans Arabic"', 'sans-serif'],
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-in-out',
                'slide-up': 'slideUp 0.4s ease-out',
                'slide-in-right': 'slideInRight 0.3s ease-out',
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'bounce-slow': 'bounce 2s infinite',
                'gradient-x': 'gradientX 3s ease infinite',
                'float': 'float 3s ease-in-out infinite',
                'shimmer': 'shimmer 2s linear infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                slideInRight: {
                    '0%': { transform: 'translateX(20px)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                },
                gradientX: {
                    '0%, 100%': { backgroundPosition: '0% 50%' },
                    '50%': { backgroundPosition: '100% 50%' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
            },
            backgroundSize: {
                '200%': '200%',
            },
            backdropBlur: {
                xs: '2px',
            },
        },
    },
    plugins: [],
}
