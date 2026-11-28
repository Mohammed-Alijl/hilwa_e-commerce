import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OrderActions } from './OrderActions';
import type { OrderDetail, OrderPerson, OrderStatus } from '@/types/models';

const state = vi.hoisted(() => ({
    permissions: ['edit_order'],
    post: vi.fn(),
    put: vi.fn(),
    errors: {} as Record<string, string>,
}));

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');
    return {
        Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
        usePage: () => ({ props: { auth: { permissions: state.permissions } } }),
        useForm: <T extends Record<string, unknown>>(initial: T) => {
            const [data, setData] = React.useState(initial);
            return {
                data,
                errors: state.errors,
                processing: false,
                setData: (field: keyof T, value: T[keyof T]) =>
                    setData((current) => ({ ...current, [field]: value })),
                post: state.post,
                put: state.put,
            };
        },
    };
});

const order: OrderDetail = {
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
    notes: null,
    placed_at: '2026-11-22T09:30:00+03:00',
    items: [],
};
const drivers: OrderPerson[] = [{ id: 14, name: 'Sami Driver' }];
const availableStatuses: OrderStatus[] = ['out_for_delivery', 'cancelled'];

describe('OrderActions', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        state.permissions = ['edit_order'];
        state.errors = {};
        vi.stubGlobal(
            'route',
            (name: string, id?: number) => `/admin/orders/${id}/${name.split('.')[1]}`,
        );
    });

    it('posts a server-approved transition and confirms cancellation accessibly', () => {
        render(
            <OrderActions order={order} drivers={drivers} availableStatuses={availableStatuses} />,
        );

        fireEvent.click(screen.getByRole('combobox', { name: 'Next status' }));
        fireEvent.click(screen.getByRole('option', { name: 'Out for delivery' }));
        fireEvent.click(screen.getByRole('button', { name: 'Update status' }));
        expect(state.post).toHaveBeenCalledWith('/admin/orders/82/status');

        fireEvent.click(screen.getByRole('button', { name: 'Cancel order' }));
        const dialog = screen.getByRole('dialog', { name: 'Cancel this order?' });
        fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel order' }));
        expect(state.post).toHaveBeenCalledWith('/admin/orders/82/cancel', expect.any(Object));
    });

    it('submits an assigned driver and hides mutations without edit permission', () => {
        const { unmount } = render(
            <OrderActions
                order={{ ...order, status: 'confirmed', driver: null, driver_id: null }}
                drivers={drivers}
                availableStatuses={[]}
            />,
        );
        fireEvent.click(screen.getByRole('combobox', { name: 'Assign driver' }));
        fireEvent.click(screen.getByRole('option', { name: 'Sami Driver' }));
        fireEvent.click(screen.getByRole('button', { name: 'Save driver' }));
        expect(state.put).toHaveBeenCalledWith('/admin/orders/82/driver');

        unmount();
        state.permissions = [];
        render(
            <OrderActions order={order} drivers={drivers} availableStatuses={availableStatuses} />,
        );
        expect(screen.queryByRole('button', { name: 'Update status' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Cancel order' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Edit order' })).not.toBeInTheDocument();
    });
});
