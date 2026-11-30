import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CouponTable } from './CouponTable';

vi.mock('@inertiajs/react', () => ({
    Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
        <a href={href} {...props}>
            {children}
        </a>
    ),
}));

const coupon = {
    id: 5,
    product_id: 9,
    product_name: 'Water bottle',
    start_date: '2026-01-01',
    end_date: '2026-01-31',
    discount_type: 'fixed' as const,
    discount_value: 12.5,
};

describe('CouponTable', () => {
    beforeEach(() => {
        vi.stubGlobal('route', (name: string, id?: number) => `/admin/coupons/${id}/${name}`);
    });

    it('renders server coupon props and translated column headers', () => {
        const onDelete = vi.fn();

        render(<CouponTable coupons={[coupon]} onDelete={onDelete} canEdit />);

        expect(screen.getByRole('columnheader', { name: 'Product' })).toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'Start date' })).toBeInTheDocument();
        expect(screen.getByText('Water bottle')).toBeInTheDocument();
        expect(screen.getByText('2026-01-01')).toBeInTheDocument();
        expect(screen.getByText('2026-01-31')).toBeInTheDocument();
        expect(screen.getByText('Fixed')).toBeInTheDocument();
        expect(screen.getByText('12.5')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Edit Water bottle' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Delete Water bottle' }));
        expect(onDelete).toHaveBeenCalledWith(coupon);
    });

    it('uses the translated empty state', () => {
        render(<CouponTable coupons={[]} />);

        expect(screen.getByText('No coupons found.')).toBeInTheDocument();
    });
});
