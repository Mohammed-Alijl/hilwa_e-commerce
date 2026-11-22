import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OrderForm } from './OrderForm';
import type { OrderFormData, OrderFormProps } from '@/types/orders';

const formState = vi.hoisted(() => ({
    errors: {} as Record<string, string>,
    processing: false,
    post: vi.fn(),
    put: vi.fn(),
    transform: vi.fn(),
}));

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');
    return {
        usePage: () => ({ props: { currency: 'USD' } }),
        useForm: (initial: OrderFormData) => {
            const [data, setData] = React.useState(initial);
            return {
                data,
                errors: formState.errors,
                processing: formState.processing,
                setData: (field: keyof OrderFormData, value: unknown) =>
                    setData((current) => ({ ...current, [field]: value })),
                transform: (callback: (value: OrderFormData) => OrderFormData) => {
                    formState.transform(callback(data));
                },
                post: formState.post,
                put: formState.put,
            };
        },
    };
});

vi.mock('@/layouts/DashboardLayout', () => ({
    DashboardLayout: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const props: OrderFormProps = {
    customers: [{ id: 3, name: 'Noura Al-Harbi' }],
    drivers: [{ id: 13, name: 'Faisal Al-Dosari' }],
    products: [
        { id: 55, name: 'Organic Honey', sku: 'HON-55', price: '12.50' },
        { id: 56, name: 'Green Tea', sku: 'TEA-56', price: '8.00' },
    ],
    payments: ['unpaid', 'cash_on_delivery', 'online_paid', 'refunded'],
};

describe('OrderForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        formState.errors = {};
        formState.processing = false;
        vi.stubGlobal('route', (name: string, id?: number) => {
            if (name === 'orders.store') return '/admin/orders';
            if (name === 'orders.update') return `/admin/orders/${id}`;
            return `/admin/${name.replace('.', '/')}${id ? `/${id}` : ''}`;
        });
    });

    it('adds and removes item rows and searches the product choices', () => {
        render(<OrderForm {...props} />);

        fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
        expect(screen.getAllByLabelText('Product')).toHaveLength(1);

        fireEvent.change(screen.getByLabelText('Search products'), { target: { value: 'tea' } });
        fireEvent.click(screen.getByRole('combobox', { name: 'Product' }));
        expect(screen.getByRole('option', { name: /Green Tea/ })).toBeInTheDocument();
        expect(screen.queryByRole('option', { name: /Organic Honey/ })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('option', { name: /Green Tea/ }));

        fireEvent.click(screen.getByRole('button', { name: 'Remove item' }));
        expect(screen.queryByLabelText('Product')).not.toBeInTheDocument();
    });

    it('renders server field errors and disables submit while processing', () => {
        formState.errors = { customer_id: 'Choose a customer.' };
        formState.processing = true;
        render(<OrderForm {...props} />);

        expect(screen.getByText('Choose a customer.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Saving order…' })).toBeDisabled();
    });

    it('recalculates totals for quantity changes and submits only form fields', () => {
        render(<OrderForm {...props} />);
        fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
        fireEvent.click(screen.getByRole('combobox', { name: 'Product' }));
        fireEvent.click(screen.getByRole('option', { name: /Organic Honey/ }));
        fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '3' } });

        expect(screen.getAllByText('$37.50')).toHaveLength(2);
        fireEvent.click(screen.getByRole('button', { name: 'Save order' }));
        expect(formState.post).toHaveBeenCalledWith('/admin/orders');
        expect(formState.transform.mock.calls[0]?.[0]).not.toHaveProperty('total');
    });
});
