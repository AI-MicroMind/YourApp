/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
        extend: {
            // NOTE: the app themes via CSS variables (client/src/index.css), not these
            // classes. These are pointed at the same vars so any future Tailwind brand
            // class is theme-aware (gold in dark, teal in light) instead of a static gold.
            colors: {
                // Brand Colors (theme-aware via CSS vars)
                brand: {
                    primary: 'var(--primary)',
                    hover: 'var(--primary-light)',
                    bone: '#F2F3EC',
                },
                // Backgrounds (theme-aware)
                bg: {
                    page: 'var(--bg-page)',
                    surface: 'var(--bg-surface)',
                    input: 'var(--bg-input)',
                    hover: 'var(--bg-hover)',
                },
                // Typography (theme-aware)
                text: {
                    main: 'var(--text-main)',
                    muted: 'var(--text-muted)',
                    onBrand: 'var(--on-primary)',
                },
                // Borders (theme-aware)
                border: {
                    subtle: 'var(--border)',
                    active: 'var(--primary)',
                },
                // Status colors (match the semantic CSS vars)
                status: {
                    success: 'var(--success-color)',
                    warning: 'var(--warning-color)',
                    danger: 'var(--danger-color)',
                },
            },
            // Border Radius - V4 Softer/Friendlier
            borderRadius: {
                'sm': '4px',
                'DEFAULT': '6px',
                'md': '8px',
                'lg': '12px',
                'xl': '16px',
            },
            // Box Shadows
            boxShadow: {
                'button': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                'button-hover': '0 6px 8px -1px rgba(0, 0, 0, 0.4), 0 3px 5px -1px rgba(0, 0, 0, 0.08)',
                'card': '0 4px 20px rgba(0, 0, 0, 0.3)',
            },
            // Font Family
            fontFamily: {
                sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
                heading: ['Outfit', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
