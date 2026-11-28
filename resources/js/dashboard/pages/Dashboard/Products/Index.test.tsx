import { fireEvent, render, screen } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProductSummary } from '@/types/products';
import ProductsIndex from './Index';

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

const product: ProductSummary = {
    id: 5,
    name: 'Water bottle',
    sku: 'SKU-5',
    price: 100,
    special_price: 80,
    effective_price: 80,
    stock_quantity: 12,
    stock_status: '0',
    status: true,
    weight_in_points: 1,
    category: 'Bottles',
    unit: 'Piece',
    image_url: null,
};

describe('ProductsIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = ['view_product', 'add_product', 'edit_product', 'delete_product'];
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined ? `/admin/products/${name.split('.')[1]}` : `/admin/products/${id}`,
        );
    });

    it('creates, edits and deletes when the admin has the permissions', () => {
        render(<ProductsIndex products={[product]} />);

        expect(screen.getByRole('link', { name: 'Create product' })).toHaveAttribute(
            'href',
            '/admin/products/create',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete Water bottle' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/products/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('hides mutations when the admin can only view products', () => {
        page.permissions = ['view_product'];

        render(<ProductsIndex products={[product]} />);

        expect(screen.queryByRole('link', { name: 'Create product' })).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Delete Water bottle' }),
        ).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Edit Water bottle' })).not.toBeInTheDocument();
    });
});
