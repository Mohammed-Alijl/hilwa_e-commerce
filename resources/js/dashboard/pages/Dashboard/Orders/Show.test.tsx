import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ShowOrder from './Show';
import type { OrderShowProps } from '@/types/orders';

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
        <a href={href} {...props}>
            {children}
        </a>
    ),
    useForm: () => ({
        data: { status: 'confirmed', driver_id: 13 },
        errors: {},
        processing: false,
        setData: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
    }),
    usePage: () => ({
        props: {
            currency: 'USD',
            timezone: 'Asia/Jerusalem',
            auth: { permissions: [] },
        },
    }),
}));

vi.mock('@/layouts/DashboardLayout', () => ({
    DashboardLayout: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const props: OrderShowProps = {
    order: {
        id: 82,
        order_number: 'ORD-10482',
        customer: { id: 3, name: 'Noura Al-Harbi' },
        driver: { id: 13, name: 'Faisal Al-Dosari' },
        customer_id: 3,
        driver_id: 13,
        status: 'assigned',
        payment_status: 'cash_on_delivery',
        subtotal: '100.00',
        delivery_fee: '5.00',
        discount_total: '0.00',
        total: '105.00',
        delivered_at: null,
        cash_collected_at: null,
        notes: 'Leave the package at the door.',
        placed_at: '2026-11-22T09:30:00+03:00',
        items: [
            {
                id: 1,
                product_id: 55,
                product_name: 'Organic Honey',
                sku: 'HON-55',
                unit_price: '25.00',
                quantity: 4,
                line_total: '100.00',
            },
        ],
    },
    drivers: [{ id: 13, name: 'Faisal Al-Dosari' }],
    available_statuses: ['out_for_delivery', 'cancelled'],
};

describe('ShowOrder', () => {
    beforeEach(() => {
        vi.stubGlobal('route', (name: string) => `/admin/${name.replace('.', '/')}`);
    });

    it('shows order summary, customer, timing and item snapshots', () => {
        render(<ShowOrder {...props} />);

        expect(
            screen.getByRole('heading', { level: 1, name: 'Order ORD-10482' }),
        ).toBeInTheDocument();
        expect(screen.getByText('Noura Al-Harbi')).toBeInTheDocument();
        expect(screen.getByText('Faisal Al-Dosari')).toBeInTheDocument();
        expect(screen.getByText('Leave the package at the door.')).toBeInTheDocument();
        expect(screen.getByRole('table', { name: 'Order items' })).toBeInTheDocument();
        expect(screen.getByText('Organic Honey')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Back to orders' })).toHaveAttribute(
            'href',
            '/admin/orders/index',
        );
    });
});
