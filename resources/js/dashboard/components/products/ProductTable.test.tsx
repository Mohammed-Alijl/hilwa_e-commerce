import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProductSummary } from '@/types/products';
import { ProductTable } from './ProductTable';

vi.mock('@inertiajs/react', () => ({
    Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
        <a href={href} {...props}>
            {children}
        </a>
    ),
    usePage: () => ({ props: { currency: 'SAR' } }),
}));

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

describe('ProductTable', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'route',
            (name: string, id?: number) => `/admin/products/${id}/${name.split('.')[1]}`,
        );
    });

    it('renders catalog fields and exposes permission-gated row actions', () => {
        const onDelete = vi.fn();

        render(<ProductTable products={[product]} canEdit onDelete={onDelete} />);

        expect(screen.getByRole('link', { name: 'Water bottle' })).toHaveAttribute(
            'href',
            '/admin/products/5/show',
        );
        expect(screen.getByText('Bottles')).toBeInTheDocument();
        expect(screen.getByText('Piece')).toBeInTheDocument();
        expect(screen.getByText('In stock')).toBeInTheDocument();
        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Edit Water bottle' })).toHaveAttribute(
            'href',
            '/admin/products/5/edit',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete Water bottle' }));

        expect(onDelete).toHaveBeenCalledWith(product);
    });

    it('hides row actions when the admin lacks the permissions', () => {
        render(<ProductTable products={[product]} />);

        expect(screen.queryByRole('link', { name: 'Edit Water bottle' })).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Delete Water bottle' }),
        ).not.toBeInTheDocument();
    });
});
