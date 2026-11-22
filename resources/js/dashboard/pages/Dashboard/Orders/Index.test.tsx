import { fireEvent, render, screen } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { OrdersIndexProps } from '@/types/orders';
import OrdersIndex from './Index';

const page = vi.hoisted(() => ({
    url: '/admin/orders?page=2&status=pending',
    props: {
        auth: { permissions: ['view_order', 'add_order'] },
        currency: 'SAR',
        timezone: 'Asia/Riyadh',
    },
}));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        router: { get: vi.fn() },
        Head: () => null,
        usePage: () => page,
        Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
    };
});

const props: OrdersIndexProps = {
    orders: {
        data: [
            {
                id: 82,
                order_number: 'ORD-10482',
                customer: { id: 3, name: 'Noura Al-Harbi' },
                driver: { id: 13, name: 'Faisal Al-Dosari' },
                status: 'out_for_delivery',
                payment_status: 'cash_on_delivery',
                total: '145.00',
                placed_at: '2026-11-22T09:30:00+03:00',
            },
        ],
        current_page: 2,
        last_page: 2,
        per_page: 15,
        total: 16,
        from: 16,
        to: 16,
        links: [],
    },
    filters: {
        status: 'pending',
        payment_status: '',
        driver_id: null,
        from: '',
        to: '',
        search: '',
        per_page: 15,
        page: 2,
    },
    statuses: [
        'pending',
        'confirmed',
        'assigned',
        'out_for_delivery',
        'delivered',
        'cancelled',
        'returned',
    ],
    payments: ['unpaid', 'cash_on_delivery', 'online_paid', 'refunded'],
    drivers: [{ id: 13, name: 'Faisal Al-Dosari' }],
};

describe('OrdersIndex', () => {
    beforeEach(() => {
        vi.mocked(router.get).mockClear();
        page.props.auth.permissions = ['view_order', 'add_order'];
        vi.stubGlobal('route', (name: string, id?: number) =>
            name === 'orders.show' ? `/admin/orders/${id}` : `/admin/${name.replace('.', '/')}`,
        );
    });

    it('renders real order details and translated status/payment pills', () => {
        render(<OrdersIndex {...props} />);

        expect(screen.getByRole('heading', { name: 'Orders' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'ORD-10482' })).toHaveAttribute(
            'href',
            '/admin/orders/82',
        );
        expect(screen.getByText('Noura Al-Harbi')).toBeInTheDocument();
        expect(screen.getByText('Cash on delivery')).toBeInTheDocument();
        expect(screen.getByText('Out for delivery')).toBeInTheDocument();
        expect(screen.getByText('Faisal Al-Dosari')).toBeInTheDocument();
        expect(screen.getByRole('table', { name: 'Orders' })).toBeInTheDocument();
    });

    it('shows an empty state with the create action when there are no orders', () => {
        render(
            <OrdersIndex
                {...props}
                orders={{ ...props.orders, data: [], total: 0, from: null, to: null }}
            />,
        );

        expect(screen.getByText('No orders found')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Create order' })).toHaveAttribute(
            'href',
            '/admin/orders/create',
        );
    });

    it('sends status changes to the server and resets pagination', () => {
        render(<OrdersIndex {...props} />);

        fireEvent.click(screen.getByRole('combobox', { name: 'Order status' }));
        fireEvent.click(screen.getByRole('option', { name: 'Confirmed' }));

        expect(router.get).toHaveBeenCalledWith(
            '/admin/orders',
            { page: '1', status: 'confirmed' },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    });

    it('hides order creation when the admin lacks add_order', () => {
        page.props.auth.permissions = ['view_order'];
        render(<OrdersIndex {...props} />);

        expect(screen.queryByRole('link', { name: 'Create order' })).not.toBeInTheDocument();
    });
});
