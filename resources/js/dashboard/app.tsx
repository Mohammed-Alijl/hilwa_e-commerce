import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import type { ComponentType } from 'react';
import { AppErrorBoundary } from '@/layouts/parts/AppErrorBoundary';
import '@/lib/i18n';
import '../../css/dashboard.css';

const pages = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx');

createInertiaApp({
    resolve: async (name) => {
        const page = pages[`./pages/${name}.tsx`];

        if (!page) {
            throw new Error(`Unknown Inertia page: ${name}`);
        }

        const module = await page();

        return module.default;
    },
    setup({ el, App, props }) {
        createRoot(el).render(
            <AppErrorBoundary>
                <App {...props} />
            </AppErrorBoundary>,
        );
    },
    title: (title) => (title ? `${title} · Hilwa` : 'Hilwa'),
    progress: {
        color: 'var(--primary)',
        showSpinner: false,
    },
});
