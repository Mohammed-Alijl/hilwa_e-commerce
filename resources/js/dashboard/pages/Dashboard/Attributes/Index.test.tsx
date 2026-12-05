import { fireEvent, render, screen, within } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Paginated } from '@/types/models';
import type { AttributeRow } from '@/types/attributes';
import AttributesIndex from './Index';

const page = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: () => null,
        router: { delete: vi.fn(), get: vi.fn() },
        usePage: () => ({
            url: '/admin/attributes',
            props: { currency: 'SAR', auth: { permissions: page.permissions } },
        }),
        Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
    };
});

const attribute: AttributeRow = {
    id: 5,
    name: 'Size',
    display_order: 1,
    frontend_type: 'menu',
    status: true,
    name_translations: { en: 'Size', ar: 'مقاس' },
    values: [{ id: 9, name: 'Large', frontend_type_value: 'lg' }],
};

const filters = {
    search: '',
    per_page: 15,
    page: 1,
};

const paginated = {
    data: [attribute],
    links: [],
    from: 1,
    to: 1,
    total: 1,
    last_page: 1,
    current_page: 1,
    per_page: 15,
} as unknown as Paginated<AttributeRow>;

describe('AttributesIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = [
            'view_attribute',
            'add_attribute',
            'edit_attribute',
            'delete_attribute',
        ];
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined
                ? `/admin/attributes/${name.split('.')[1]}`
                : `/admin/attributes/${id}`,
        );
    });

    it('creates, edits and deletes when the admin has the permissions', () => {
        render(<AttributesIndex attributes={paginated} filters={filters} />);

        expect(screen.getByRole('link', { name: 'Create attribute' })).toHaveAttribute(
            'href',
            '/admin/attributes/create',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete Size' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/attributes/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('opens the view modal with translations and values', async () => {
        render(<AttributesIndex attributes={paginated} filters={filters} />);

        fireEvent.click(screen.getByRole('button', { name: 'Size' }));

        const dialog = await screen.findByRole('dialog');
        expect(within(dialog).getByText('Attribute details')).toBeInTheDocument();
        expect(within(dialog).getByText('#5')).toBeInTheDocument();
        expect(within(dialog).getByText('Display order')).toBeInTheDocument();
        expect(within(dialog).getByText('AR')).toBeInTheDocument();
        expect(within(dialog).getByText('مقاس')).toBeInTheDocument();
        expect(within(dialog).getByText('Large')).toBeInTheDocument();
        expect(within(dialog).getByText('lg')).toBeInTheDocument();
        expect(within(dialog).getByRole('link', { name: 'Edit attribute' })).toHaveAttribute(
            'href',
            '/admin/attributes/5',
        );
    });

    it('submits the search through the query string', () => {
        render(<AttributesIndex attributes={paginated} filters={filters} />);

        fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'Size' } });
        fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

        expect(router.get).toHaveBeenCalledWith(
            '/admin/attributes',
            { search: 'Size', page: '1' },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    });

    it('hides mutations when the admin can only view attributes', () => {
        page.permissions = ['view_attribute'];

        render(<AttributesIndex attributes={paginated} filters={filters} />);

        expect(screen.queryByRole('link', { name: 'Create attribute' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Delete Size' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Edit Size' })).not.toBeInTheDocument();
    });
});
