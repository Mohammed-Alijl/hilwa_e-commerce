import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.{ts,tsx}',
    ],

    theme: {
        extend: {
            fontSize: {
                // Figma login type scale (below/above the Tailwind defaults).
                9: ['9px'],
                10: ['10px'],
                11: ['11px'],
                13: ['13px'],
                15: ['15px'],
                30: ['30px'],
                32: ['32px'],
                44: ['44px'],
            },
            spacing: {
                13: '3.25rem', // 52px — Figma input/button height
                144: '36rem', // 576px — login brand panel width
            },
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
                dashboard: ['Inter', 'Noto Sans Arabic', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                background: 'var(--background)',
                surface: {
                    DEFAULT: 'var(--surface)',
                    muted: 'var(--surface-muted)',
                },
                subtle: 'var(--border)',
                foreground: 'var(--foreground)',
                muted: 'var(--muted-foreground)',
                primary: {
                    DEFAULT: 'var(--primary)',
                    foreground: 'var(--primary-foreground)',
                    hover: 'var(--primary-hover)',
                },
                accent: {
                    DEFAULT: 'var(--accent)',
                    foreground: 'var(--accent-foreground)',
                },
                success: {
                    DEFAULT: 'var(--success)',
                    soft: 'var(--success-soft)',
                },
                warning: {
                    DEFAULT: 'var(--warning)',
                    soft: 'var(--warning-soft)',
                    foreground: 'var(--warning-foreground)',
                },
                danger: {
                    DEFAULT: 'var(--danger)',
                    soft: 'var(--danger-soft)',
                    foreground: 'var(--danger-foreground)',
                    hover: 'var(--danger-hover)',
                },
                ring: 'var(--ring)',
                chart: {
                    1: 'var(--chart-1)',
                    2: 'var(--chart-2)',
                    3: 'var(--chart-3)',
                    4: 'var(--chart-4)',
                    5: 'var(--chart-5)',
                    6: 'var(--chart-6)',
                },
            },
        },
    },

    plugins: [forms],
};
