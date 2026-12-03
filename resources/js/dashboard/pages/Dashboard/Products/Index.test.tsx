import { fireEvent, render, screen } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Paginated } from '@/types/models';
import type { ProductSummary } from '@/types/products';
import ProductsIndex from './Index';

const page = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: () => null,
        router: { delete: vi.fn(), get: vi.fn() },
        usePage: () => ({
            url: '/admin/products',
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

const paginated = {
    data: [product],
    links: [],
    from: 1,
    to: 1,
    total: 1,
    last_page: 1,
    current_page: 1,
    per_page: 15,
} as unknown as Paginated<ProductSummary>;

const filters = {
    search: '',
    per_page: 15,
    page: 1,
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
        render(<ProductsIndex products={paginated} filters={filters} />);

        expect(screen.getByRole('link', { name: 'Create product' })).toHaveAttribute(
            'href',
            '/admin/products/create',
        );
        expect(screen.getByText('Showing 1–1 of 1 products')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Delete Water bottle' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/products/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('submits the search through the query string', () => {
        render(<ProductsIndex products={paginated} filters={filters} />);

        fireEvent.change(screen.getByLabelText('Search'), { target: { value: ' bottle ' } });
        fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

        expect(router.get).toHaveBeenCalledWith(
            '/admin/products',
            { search: 'bottle', page: '1' },
            expect.objectContaining({ preserveScroll: true, replace: true }),
        );
    });

    it('renders pagination links when the list has more than one page', () => {
        render(
            <ProductsIndex
                products={{
                    ...paginated,
                    links: [
                        { url: null, label: '&laquo; Previous', active: false },
                        { url: '/admin/products?page=1', label: '1', active: true },
                        { url: '/admin/products?page=2', label: '2', active: false },
                        { url: '/admin/products?page=2', label: 'Next &raquo;', active: false },
                    ],
                    from: 1,
                    to: 1,
                    total: 2,
                    last_page: 2,
                }}
                filters={filters}
            />,
        );

        expect(screen.getByText('Showing 1–1 of 2 products')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: '2' })).toHaveAttribute(
            'href',
            '/admin/products?page=2',
        );
        expect(screen.getByText('Next')).toBeInTheDocument();
    });

    it('hides mutations when the admin can only view products', () => {
        page.permissions = ['view_product'];

        render(<ProductsIndex products={paginated} filters={filters} />);

        expect(screen.queryByRole('link', { name: 'Create product' })).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Delete Water bottle' }),
        ).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Edit Water bottle' })).not.toBeInTheDocument();
    });
});
