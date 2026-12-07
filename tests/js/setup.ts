import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import i18n from '@/lib/i18n';

// The app boots in Arabic; component tests assert English copy unless they opt in.
beforeEach(async () => {
    await i18n.changeLanguage('en');
});

// Vitest runs without globals, so Testing Library cannot register its own cleanup.
afterEach(cleanup);

// Recharts' ResponsiveContainer needs ResizeObserver, which jsdom does not implement.
class ResizeObserverMock implements ResizeObserver {
    observe(): void {}

    unobserve(): void {}

    disconnect(): void {}
}

if (typeof window.ResizeObserver === 'undefined') {
    window.ResizeObserver = ResizeObserverMock;
}
