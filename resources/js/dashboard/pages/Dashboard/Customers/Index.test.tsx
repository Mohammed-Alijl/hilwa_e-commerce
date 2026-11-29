import { fireEvent, render, screen } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CustomerSummary } from '@/types/customers';
import CustomersIndex from './Index';

const page = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: () => null,
        router: { delete: vi.fn() },
        usePage: () => ({
            props: { currency: 'SAR', auth: { permissions: page.permissions } },
        }),
        Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
    };
});

const customer: CustomerSummary = {
    id: 5,
    name: 'Existing Customer',
    email: 'customer@example.test',
    mobile_number: '11112222',
    status: true,
    image_url: null,
};

describe('CustomersIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = ['view_customer', 'add_customer', 'edit_customer', 'delete_customer'];
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined ? `/admin/customers/${name.split('.')[1]}` : `/admin/customers/${id}`,
        );
    });

    it('creates, edits and deletes when the admin has the permissions', () => {
        render(<CustomersIndex customers={[customer]} />);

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

    it('hides mutations when the admin can only view customers', () => {
        page.permissions = ['view_customer'];

        render(<CustomersIndex customers={[customer]} />);

        expect(screen.queryByRole('link', { name: 'Create customer' })).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Delete Existing Customer' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Edit Existing Customer' }),
        ).not.toBeInTheDocument();
    });
});
