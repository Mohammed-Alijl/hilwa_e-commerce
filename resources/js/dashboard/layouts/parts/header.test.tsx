import { router } from '@inertiajs/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Dialog } from '@/components/ui/dialog';
import { Header } from './Header';
import { UserMenu } from './UserMenu';

vi.mock('@inertiajs/react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@inertiajs/react')>()),
    usePage: () => ({
        props: {
            auth: {
                admin: {
                    id: 1,
                    first_name: 'Noura',
                    last_name: 'Al-Harbi',
                    email: 'admin@example.test',
                    image: null,
                    role: 'Admin',
                },
                permissions: [],
            },
            locale: 'en',
            locales: {
                en: 'https://hilwa.test/en/admin/preview',
                ar: 'https://hilwa.test/ar/admin/preview',
            },
        },
    }),
}));

beforeAll(() => {
    vi.stubGlobal('route', (name: string) =>
        name === 'admin.logout' ? '/admin/logout' : '/missing',
    );
});
afterAll(() => {
    vi.unstubAllGlobals();
});

function renderHeader(onToggleSidebar = vi.fn()) {
    return render(
        <Dialog>
            <Header collapsed={false} onToggleSidebar={onToggleSidebar} />
        </Dialog>,
    );
}

describe('Header', () => {
    it('shows the workspace without claiming an unknown store or message status', () => {
        const toggle = vi.fn();
        renderHeader(toggle);
        expect(screen.getByText('Workspace')).toBeInTheDocument();
        expect(screen.getByText('Store status unavailable')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Messages unavailable' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Fullscreen' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
        expect(toggle).toHaveBeenCalledOnce();
    });

    it('offers full-page locale links using the exact shared URLs', async () => {
        renderHeader();
        fireEvent.keyDown(screen.getByRole('button', { name: 'Language' }), { key: 'Enter' });
        expect(await screen.findByRole('menuitem', { name: 'English' })).toHaveAttribute(
            'href',
            'https://hilwa.test/en/admin/preview',
        );
        expect(screen.getByRole('menuitem', { name: 'العربية' })).toHaveAttribute(
            'href',
            'https://hilwa.test/ar/admin/preview',
        );
    });

    it('shows the admin identity and sends logout as a POST to the named route', async () => {
        const post = vi.spyOn(router, 'post').mockImplementation(() => undefined);
        renderHeader();
        fireEvent.keyDown(screen.getByRole('button', { name: 'Account menu' }), { key: 'Enter' });
        expect(await screen.findByText('Noura Al-Harbi')).toBeInTheDocument();
        expect(screen.getByText('Admin')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
        expect(post).toHaveBeenCalledWith('/admin/logout');
        post.mockRestore();
    });

    it('keeps the account control absent when no admin is authenticated', () => {
        render(<UserMenu admin={null} />);
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('requests fullscreen and gracefully ignores a rejected browser request', async () => {
        const request = vi.fn().mockRejectedValue(new Error('Fullscreen denied'));
        Object.defineProperty(document.documentElement, 'requestFullscreen', {
            configurable: true,
            value: request,
        });
        renderHeader();
        fireEvent.click(screen.getByRole('button', { name: 'Fullscreen' }));
        await waitFor(() => expect(request).toHaveBeenCalledOnce());
        Reflect.deleteProperty(document.documentElement, 'requestFullscreen');
    });

    it('does not fail when the browser has no fullscreen API', () => {
        renderHeader();
        expect(() =>
            fireEvent.click(screen.getByRole('button', { name: 'Fullscreen' })),
        ).not.toThrow();
    });
});
