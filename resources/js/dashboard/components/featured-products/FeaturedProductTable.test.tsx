import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FeaturedProductTable } from './FeaturedProductTable';
import type { FeaturedProductRow } from '@/types/featured-products';

vi.mock('@inertiajs/react', () => ({
    Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
        <a href={href} {...props}>
            {children}
        </a>
    ),
    usePage: () => ({
        props: { auth: { permissions: ['view_product'] } },
    }),
}));

const featured: FeaturedProductRow = {
    id: 7,
    product_id: 9,
    product_name: 'Water bottle',
    start_at: '2026-01-01',
    end_at: '2026-01-31',
    display_order: 3,
    status: true,
};

describe('FeaturedProductTable', () => {
    beforeEach(() => {
        vi.stubGlobal('route', (name: string, id?: number) => {
            const [resource, action] = name.split('.');

            if (id === undefined) {
                return `/admin/${resource}/${action}`;
            }

            return action === 'show' ? `/admin/${resource}/${id}` : `/admin/${resource}/${id}/edit`;
        });
    });

    it('renders translated headers and the server row values', () => {
        render(<FeaturedProductTable featuredProducts={[featured]} canEdit />);

        expect(screen.getByRole('columnheader', { name: 'Product' })).toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'Start date' })).toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'End date' })).toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'Display order' })).toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'Status' })).toBeInTheDocument();
        expect(screen.getByText('Water bottle')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Water bottle' })).toHaveAttribute(
            'href',
            '/admin/products/9',
        );
        expect(screen.getByText('Jan 1, 2026')).toBeInTheDocument();
        expect(screen.getByText('Jan 31, 2026')).toBeInTheDocument();
        expect(screen.getByText('3')).toBeInTheDocument();
        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.queryByText('undefined')).not.toBeInTheDocument();
    });

    it('calls onDelete from the ghost delete button', () => {
        const onDelete = vi.fn();

        render(<FeaturedProductTable featuredProducts={[featured]} onDelete={onDelete} />);

        const button = screen.getByRole('button', { name: 'Delete Water bottle' });

        expect(button).toHaveClass('text-muted');

        fireEvent.click(button);

        expect(onDelete).toHaveBeenCalledWith(featured);
    });
});
