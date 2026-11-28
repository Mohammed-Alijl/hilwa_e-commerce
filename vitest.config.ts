import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./resources/js/dashboard', import.meta.url)),
        },
    },
    test: {
        environment: 'jsdom',
        include: ['resources/js/dashboard/**/*.test.{ts,tsx}'],
        setupFiles: ['tests/js/setup.ts'],
    },
});
