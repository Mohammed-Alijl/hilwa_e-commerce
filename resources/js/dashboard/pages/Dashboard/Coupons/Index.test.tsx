import { fireEvent, render, screen, within } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CouponRow } from '@/types/coupons';
import type { Paginated } from '@/types/models';
import CouponsIndex from './Index';

const page = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: () => null,
        router: { delete: vi.fn(), get: vi.fn() },
        usePage: () => ({
            url: '/admin/coupons',
            props: { currency: 'SAR', auth: { permissions: page.permissions } },
        }),
        Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
    };
});

const coupon: CouponRow = {
    id: 5,
    code: 'SAVE10',
    product_id: 9,
    product_name: 'Water bottle',
    start_date: '2026-01-01',
    end_date: '2026-01-31',
    discount_type: 'fixed',
    discount_value: 12.5,
};

const filters = {
    search: '',
    per_page: 15,
    page: 1,
};

const paginated = {
    data: [coupon],
    links: [],
    from: 1,
    to: 1,
    total: 1,
    last_page: 1,
    current_page: 1,
    per_page: 15,
} as unknown as Paginated<CouponRow>;

describe('CouponsIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = ['view_coupon', 'add_coupon', 'edit_coupon', 'delete_coupon'];
        vi.stubGlobal('route', (name: string, id?: number) => {
            const action = name.split('.')[1];

            if (id === undefined) {
                return `/admin/coupons/${action}`;
            }

            return action === 'destroy' ? `/admin/coupons/${id}` : `/admin/coupons/${id}/${action}`;
        });
    });

    it('creates, edits and deletes with the named product in the dialog', () => {
        render(<CouponsIndex coupons={paginated} filters={filters} />);

        expect(screen.getByRole('link', { name: 'Create coupon' })).toHaveAttribute(
            'href',
            '/admin/coupons/create',
        );
        expect(screen.getByText('Showing 1–1 of 1 coupons')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Delete coupon SAVE10' }));

        const dialog = screen.getByRole('dialog');
        expect(
            within(dialog).getByText('This permanently deletes coupon SAVE10 for Water bottle.'),
        ).toBeInTheDocument();

        fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/coupons/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('hides create, edit and delete without the matching permissions', () => {
        page.permissions = ['view_coupon'];

        render(<CouponsIndex coupons={paginated} filters={filters} />);

        expect(screen.queryByRole('link', { name: 'Create coupon' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Edit coupon SAVE10' })).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Delete coupon SAVE10' }),
        ).not.toBeInTheDocument();
    });

    it('opens the coupon details in a modal from the code', async () => {
        render(<CouponsIndex coupons={paginated} filters={filters} />);

        fireEvent.click(screen.getByRole('button', { name: 'SAVE10' }));

        const dialog = await screen.findByRole('dialog');

        expect(within(dialog).getByText('Coupon details')).toBeInTheDocument();
        expect(within(dialog).getByText('Water bottle')).toBeInTheDocument();
        expect(within(dialog).getByText('SAR 12.50')).toBeInTheDocument();
        expect(within(dialog).getByRole('link', { name: 'Edit coupon' })).toHaveAttribute(
            'href',
            '/admin/coupons/5/edit',
        );
    });

    it('submits the search through the query string', () => {
        render(<CouponsIndex coupons={paginated} filters={filters} />);

        fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'Water' } });
        fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

        expect(router.get).toHaveBeenCalledWith(
            '/admin/coupons',
            { search: 'Water', page: '1' },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    });
});
