/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#0f172a', // Slate 900
                surface: '#1e293b',    // Slate 800
                primary: {
                    DEFAULT: '#6366f1',  // Indigo 500
                    hover: '#4f46e5',    // Indigo 600
                },
                danger: '#ef4444',     // Red 500
                success: '#10b981',    // Emerald 500
                warning: '#f59e0b',    // Amber 500
                text: {
                    primary: '#f8fafc',  // Slate 50
                    secondary: '#94a3b8' // Slate 400
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            backdropBlur: {
                xs: '2px',
            }
        },
    },
    plugins: [],
}
