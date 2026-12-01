import { fireEvent, render, screen, within } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CustomerDetail } from '@/types/customers';
import CustomersIndex from './Index';

const page = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: () => null,
        router: { delete: vi.fn(), get: vi.fn() },
        usePage: () => ({
            url: '/admin/customers',
            props: { currency: 'SAR', auth: { permissions: page.permissions } },
        }),
        Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
    };
});

const customer: CustomerDetail = {
    id: 5,
    name: 'Existing Customer',
    email: 'customer@example.test',
    mobile_number: '11112222',
    status: true,
    image_url: null,
    created_at: '2026-01-05T10:00:00+00:00',
    addresses: [
        {
            id: 9,
            latitude: 24.7136,
            longitude: 46.6753,
            district: 'Al Olaya',
            street: 'King Fahd Road',
            address_one: 'Building 12',
            address_two: 'Floor 3',
            postal_code: '12211',
            is_default: true,
            address_type_id: 1,
            address_type_name: 'home',
            city_id: 1,
            city_name: 'Riyadh',
            state_name: 'Riyadh',
            use_for: 'delivery',
            status: true,
        },
    ],
};

function customersPage(customers: CustomerDetail[]) {
    return {
        data: customers,
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: customers.length,
        from: customers.length > 0 ? 1 : null,
        to: customers.length > 0 ? customers.length : null,
        links: [],
    };
}

describe('CustomersIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = ['view_customer', 'add_customer', 'edit_customer', 'delete_customer'];
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined ? `/admin/customers/${name.split('.')[1]}` : `/admin/customers/${id}`,
        );
    });

    it('creates, edits and deletes when the admin has the permissions', () => {
        render(
            <CustomersIndex
                customers={customersPage([customer])}
                filters={{ search: '', per_page: 15, page: 1 }}
            />,
        );

        expect(screen.getByRole('link', { name: 'Create customer' })).toHaveAttribute(
            'href',
            '/admin/customers/create',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete Existing Customer' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/customers/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('opens the view modal with the customer contact and addresses', async () => {
        render(
            <CustomersIndex
                customers={customersPage([customer])}
                filters={{ search: '', per_page: 15, page: 1 }}
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Existing Customer' }));

        const dialog = await screen.findByRole('dialog');

        expect(within(dialog).getByText('0511112222')).toBeInTheDocument();
        expect(within(dialog).getByText('Building 12')).toBeInTheDocument();
        expect(within(dialog).getByText('Floor 3')).toBeInTheDocument();
        expect(within(dialog).getByText('Home')).toBeInTheDocument();
    });

    it('hides mutations when the admin can only view customers', () => {
        page.permissions = ['view_customer'];

        render(
            <CustomersIndex
                customers={customersPage([customer])}
                filters={{ search: '', per_page: 15, page: 1 }}
            />,
        );

        expect(screen.queryByRole('link', { name: 'Create customer' })).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Delete Existing Customer' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Edit Existing Customer' }),
        ).not.toBeInTheDocument();
    });

    it('sends the search term through the query string', () => {
        render(
            <CustomersIndex
                customers={customersPage([customer])}
                filters={{ search: '', per_page: 15, page: 1 }}
            />,
        );

        const search = screen.getByRole('searchbox');
        fireEvent.change(search, { target: { value: 'mona' } });
        fireEvent.submit(search.closest('form') as HTMLFormElement);

        expect(router.get).toHaveBeenCalledWith(
            '/admin/customers',
            expect.objectContaining({ search: 'mona', page: '1' }),
            expect.anything(),
        );
    });
});
