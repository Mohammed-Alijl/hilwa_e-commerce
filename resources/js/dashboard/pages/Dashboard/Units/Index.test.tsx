import { fireEvent, render, screen } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UnitSummary } from '@/types/units';
import UnitsIndex from './Index';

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

const unit: UnitSummary = {
    id: 5,
    name: 'Kilogram',
    name_translations: { en: 'Kilogram', ar: 'كيلوجرام' },
};

describe('UnitsIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = ['view_unit', 'add_unit', 'edit_unit', 'delete_unit'];
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined ? `/admin/units/${name.split('.')[1]}` : `/admin/units/${id}`,
        );
    });

    it('creates, edits and deletes when the admin has the permissions', () => {
        render(<UnitsIndex units={{ data: [unit], current_page: 1, last_page: 1, per_page: 15, total: 1, from: 1, to: 1, links: [] }} filters={{ search: '', per_page: 15, page: 1 }} />);

        expect(screen.getByRole('link', { name: 'Create unit' })).toHaveAttribute(
            'href',
            '/admin/units/create',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete Kilogram' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/units/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('hides mutations when the admin can only view units', () => {
        page.permissions = ['view_unit'];

        render(<UnitsIndex units={{ data: [unit], current_page: 1, last_page: 1, per_page: 15, total: 1, from: 1, to: 1, links: [] }} filters={{ search: '', per_page: 15, page: 1 }} />);

        expect(screen.queryByRole('link', { name: 'Create unit' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Delete Kilogram' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Edit Kilogram' })).not.toBeInTheDocument();
    });
});
