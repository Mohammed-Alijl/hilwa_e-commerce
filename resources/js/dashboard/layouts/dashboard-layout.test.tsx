import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardLayout } from './DashboardLayout';

vi.mock('@inertiajs/react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@inertiajs/react')>()),
    usePage: () => ({
        url: '/admin',
        props: {
            auth: { admin: null, permissions: ['view_dashboard', 'view_customer'] },
            locale: 'en',
            locales: { en: '/en/admin', ar: '/ar/admin' },
        },
    }),
}));

beforeAll(() => {
    vi.stubGlobal('route', (name: string) =>
        name === 'dashboard' ? '/admin' : `/admin/${name.replace('.index', '')}`,
    );
});

afterAll(() => {
    vi.unstubAllGlobals();
});

const STORAGE_KEY = 'hilwa.dashboard.sidebar';

describe('DashboardLayout', () => {
    beforeEach(() => {
        window.localStorage.clear();
    });

    it('renders its children inside the main area of the shell', () => {
        render(
            <DashboardLayout>
                <p>Page content</p>
            </DashboardLayout>,
        );

        expect(screen.getByRole('main')).toHaveTextContent('Page content');
        expect(screen.getByRole('banner')).toBeInTheDocument();
    });

    it('toggles the sidebar and persists the collapsed value', () => {
        render(
            <DashboardLayout>
                <p>Page content</p>
            </DashboardLayout>,
        );

        const sidebar = screen.getByRole('complementary', { name: 'Sidebar' });
        expect(sidebar).toHaveAttribute('data-collapsed', 'false');

        fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));

        expect(sidebar).toHaveAttribute('data-collapsed', 'true');
        expect(window.localStorage.getItem(STORAGE_KEY)).toBe('true');
    });

    it('restores the collapsed value on remount', () => {
        window.localStorage.setItem(STORAGE_KEY, 'true');

        render(
            <DashboardLayout>
                <p>Page content</p>
            </DashboardLayout>,
        );

        expect(screen.getByRole('complementary', { name: 'Sidebar' })).toHaveAttribute(
            'data-collapsed',
            'true',
        );
        expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();
    });

    it('returns keyboard focus to the navigation trigger after Escape', async () => {
        render(
            <DashboardLayout>
                <p>Page content</p>
            </DashboardLayout>,
        );
        const trigger = screen.getByRole('button', { name: 'Open navigation' });
        trigger.focus();
        fireEvent.click(trigger);
        const dialog = screen.getByRole('dialog');
        fireEvent.keyDown(dialog, { key: 'Escape' });

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        await waitFor(() => expect(trigger).toHaveFocus());
    });
});
