import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/css/dashboard.css',
                'resources/js/app.js',
                'resources/js/dashboard/app.tsx',
            ],
            refresh: true,
        }),
        react(),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./resources/js/dashboard', import.meta.url)),
        },
    },
    server: {
        watch: {
            // Dev-only files change on every request/build/test run; reloading on them
            // aborts in-flight Inertia visits and form posts.
            ignored: ['**/storage/**', '**/public/build/**', '**/*.timestamp-*.mjs'],
        },
    },
});
