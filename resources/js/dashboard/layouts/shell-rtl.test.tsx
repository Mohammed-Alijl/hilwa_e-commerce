import { App } from '@inertiajs/react';
import { act, fireEvent, screen } from '@testing-library/react';
import i18n from 'i18next';
import type { ComponentProps, ComponentType } from 'react';
import type { Root } from 'react-dom/client';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { DashboardLayout } from './DashboardLayout';

type Setup = (options: {
    el: HTMLElement;
    App: ComponentType<ComponentProps<typeof App>>;
    props: ComponentProps<typeof App>;
}) => void;

const state: { setup?: Setup; root?: Root; page?: ComponentProps<typeof App>['initialPage'] } =
    vi.hoisted(() => ({}));

vi.mock('@inertiajs/react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@inertiajs/react')>()),
    createInertiaApp: (options: { setup: Setup }) => {
        state.setup = options.setup;
        return Promise.resolve();
    },
    usePage: () => state.page,
}));

vi.mock('react-dom/client', async (importOriginal) => {
    const original = await importOriginal<typeof import('react-dom/client')>();
    return {
        ...original,
        createRoot: (el: HTMLElement) => {
            state.root = original.createRoot(el);
            return state.root;
        },
    };
});

beforeAll(async () => {
    vi.stubGlobal('route', (name: string) => `/admin/${name.replace('.index', '')}`);
    await import('@/app');
});
afterAll(() => {
    vi.unstubAllGlobals();
});

afterEach(async () => {
    await act(async () => state.root?.unmount());
    document.body.replaceChildren();
    await i18n.changeLanguage('en');
    window.localStorage.clear();
});

function Shell() {
    return (
        <DashboardLayout>
            <p>Content</p>
        </DashboardLayout>
    );
}

async function boot(locale: 'en' | 'ar') {
    const el = document.createElement('div');
    document.body.append(el);
    const page: ComponentProps<typeof App>['initialPage'] = {
        component: 'Dashboard/Preview',
        url: '/admin/preview',
        version: null,
        clearHistory: false,
        encryptHistory: false,
        flash: {},
        rememberedState: {},
        props: {
            auth: { admin: null, permissions: ['view_dashboard', 'view_customer'] },
            locale,
            locales: { en: '/admin/preview', ar: '/ar/admin/preview' },
            flash: { success: null, error: null },
            errors: {},
            appName: 'Hilwa',
            currency: 'SAR',
            timezone: 'Asia/Riyadh',
        },
    };
    state.page = page;
    const setup = state.setup;
    if (!setup) throw new Error('App setup was not registered');
    await act(async () => setup({ el, App: Shell, props: { initialPage: page } }));
}

describe('locale bootstrap and shell', () => {
    it('uses the server Arabic locale for navigation, drawer and menu labels on the first render', async () => {
        await boot('ar');
        expect(screen.getByRole('link', { name: 'العملاء' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'ملء الشاشة' })).toBeInTheDocument();
        fireEvent.keyDown(screen.getByRole('button', { name: 'اللغة' }), { key: 'Enter' });
        expect(await screen.findByRole('menuitem', { name: 'العربية' })).toHaveAttribute(
            'href',
            '/ar/admin/preview',
        );
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
        fireEvent.click(screen.getByRole('button', { name: 'فتح القائمة' }));
        expect(screen.getByRole('dialog', { name: 'التنقل' })).toBeInTheDocument();
    });

    it('restores English when a full locale visit boots a new app', async () => {
        await i18n.changeLanguage('ar');
        await boot('en');
        expect(screen.getByRole('link', { name: 'Customers' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Fullscreen' })).toBeInTheDocument();
    });
});
