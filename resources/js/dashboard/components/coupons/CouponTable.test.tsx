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
    usePage: () => ({
        props: { currency: 'SAR', auth: { permissions: ['view_product'] } },
    }),
}));

const coupon = {
    id: 5,
    code: 'SAVE10',
    product_id: 9,
    product_name: 'Water bottle',
    start_date: '2026-01-01',
    end_date: '2026-01-31',
    discount_type: 'fixed' as const,
    discount_value: 12.5,
};

describe('CouponTable', () => {
    beforeEach(() => {
        vi.stubGlobal('route', (name: string, id?: number) => {
            const [resource, action] = name.split('.');

            if (id === undefined) {
                return `/admin/${resource}/${action}`;
            }

            return action === 'show' || action === 'destroy'
                ? `/admin/${resource}/${id}`
                : `/admin/${resource}/${id}/${action}`;
        });
    });

    it('renders formatted server coupon props and translated column headers', () => {
        const onView = vi.fn();
        const onDelete = vi.fn();

        render(<CouponTable coupons={[coupon]} onView={onView} onDelete={onDelete} canEdit />);

        expect(screen.getByRole('columnheader', { name: 'Code' })).toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'Product' })).toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'Start date' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'SAVE10' }));
        expect(onView).toHaveBeenCalledWith(coupon);
        expect(screen.getByRole('link', { name: 'Water bottle' })).toHaveAttribute(
            'href',
            '/admin/products/9',
        );
        expect(screen.getByText('Jan 1, 2026')).toBeInTheDocument();
        expect(screen.getByText('Jan 31, 2026')).toBeInTheDocument();
        expect(screen.getByText('Fixed')).toBeInTheDocument();
        expect(screen.getByText('SAR 12.50')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Edit coupon SAVE10' })).toHaveAttribute(
            'href',
            '/admin/coupons/5/edit',
        );
        fireEvent.click(screen.getByRole('button', { name: 'Delete coupon SAVE10' }));
        expect(onDelete).toHaveBeenCalledWith(coupon);
    });

    it('renders a percent value with the percent sign', () => {
        render(
            <CouponTable
                coupons={[{ ...coupon, discount_type: 'percent', discount_value: 15.5 }]}
            />,
        );

        expect(screen.getByText('15.5%')).toBeInTheDocument();
    });

    it('uses the translated empty state', () => {
        render(<CouponTable coupons={[]} />);

        expect(screen.getByText('No coupons found.')).toBeInTheDocument();
    });
});
