import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CouponForm } from './CouponForm';

const spies = vi.hoisted(() => ({ post: vi.fn(), put: vi.fn() }));

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');

    return {
        useForm: (initial: Record<string, unknown>) => {
            const [data, setData] = React.useState(initial);

            return {
                data,
                errors: {},
                processing: false,
                setData: (field: string, value: unknown) =>
                    setData((current) => ({ ...current, [field]: value })),
                post: (url: string, options: unknown) => spies.post(url, data, options),
                put: (url: string, options: unknown) => spies.put(url, data, options),
            };
        },
        Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
    };
});

const products = [{ id: 9, name: 'Water bottle' }];

describe('CouponForm', () => {
    beforeEach(() => {
        spies.post.mockClear();
        spies.put.mockClear();
        vi.stubGlobal('route', () => '/admin/coupons');
    });

    it('posts field names that match the store validation rules', () => {
        render(<CouponForm products={products} />);

        fireEvent.submit(screen.getByRole('button', { name: 'Create coupon' }).closest('form')!);

        expect(spies.post).toHaveBeenCalledWith(
            '/admin/coupons',
            expect.objectContaining({
                code: '',
                product_id: null,
                start_date: '',
                end_date: '',
                discount_type: 'percent',
                discount_value: 0,
            }),
            { preserveScroll: true },
        );
    });

    it('shows the product placeholder instead of a blank select', () => {
        render(<CouponForm products={products} />);

        expect(screen.getByRole('combobox', { name: 'Product' })).toHaveTextContent(
            'Select a product',
        );
    });

    it('prefills the edit form from snake_case coupon props', () => {
        render(
            <CouponForm
                products={products}
                coupon={{
                    id: 5,
                    code: 'SAVE10',
                    product_id: 9,
                    product_name: 'Water bottle',
                    start_date: '2026-01-01',
                    end_date: '2026-01-31',
                    discount_type: 'fixed',
                    discount_value: 12.5,
                }}
            />,
        );

        fireEvent.submit(screen.getByRole('button', { name: 'Save changes' }).closest('form')!);

        expect(spies.put).toHaveBeenCalledWith(
            '/admin/coupons',
            expect.objectContaining({
                code: 'SAVE10',
                product_id: 9,
                start_date: '2026-01-01',
                end_date: '2026-01-31',
                discount_type: 'fixed',
                discount_value: 12.5,
            }),
            { preserveScroll: true },
        );
    });
});
