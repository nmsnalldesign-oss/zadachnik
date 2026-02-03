/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Кастомные цвета для темной темы
                dark: {
                    900: '#0f0f1a',
                    800: '#1a1a2e',
                    700: '#252542',
                    600: '#2d2d4a',
                },
                accent: {
                    purple: '#8b5cf6',
                    pink: '#ec4899',
                    blue: '#3b82f6',
                }
            }
        },
    },
    plugins: [],
}
