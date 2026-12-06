import { fireEvent, render, screen } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StoreSummary } from '@/types/stores';
import StoresIndex from './Index';

const page = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: () => null,
        router: { delete: vi.fn() },
        usePage: () => ({
            props: { currency: 'SAR', auth: { permissions: page.permissions } },
        }),
        Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
    };
});

const store: StoreSummary = {
    id: 5,
    name: 'Central Store',
    email: 'central@example.test',
    mobile_number: '12345678',
    open_time: '08:00',
    close_time: '22:00',
    zip_code: '12345',
    status: true,
    city_id: 1,
};

describe('StoresIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = ['view_store', 'add_store', 'edit_store', 'delete_store'];
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined ? `/admin/stores/${name.split('.')[1]}` : `/admin/stores/${id}`,
        );
    });

    it('creates, edits and deletes when the admin has the permissions', () => {
        render(<StoresIndex stores={{ data: [store], current_page: 1, last_page: 1, per_page: 15, total: 1, from: 1, to: 1, links: [] }} filters={{ search: '', per_page: 15, page: 1 }} />);

        expect(screen.getByRole('link', { name: 'Create store' })).toHaveAttribute(
            'href',
            '/admin/stores/create',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete Central Store' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/stores/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('hides mutations when the admin can only view stores', () => {
        page.permissions = ['view_store'];

        render(<StoresIndex stores={{ data: [store], current_page: 1, last_page: 1, per_page: 15, total: 1, from: 1, to: 1, links: [] }} filters={{ search: '', per_page: 15, page: 1 }} />);

        expect(screen.queryByRole('link', { name: 'Create store' })).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Delete Central Store' }),
        ).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Edit Central Store' })).not.toBeInTheDocument();
    });
});
