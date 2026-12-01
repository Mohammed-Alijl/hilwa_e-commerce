import { fireEvent, render, screen } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Paginated } from '@/types/models';
import type { DriverDetail } from '@/types/drivers';
import DriversIndex from './Index';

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

const driver: DriverDetail = {
    id: 5,
    name: 'Existing Driver',
    email: 'driver@example.test',
    mobile_number: '11112222',
    status: true,
    image_url: null,
    zone_id: 1,
    zone_name: 'North Zone',
    city_name: 'Riyadh',
    state_name: 'Riyadh',
    address: '123 Main St',
};

const filters = {
    search: '',
    per_page: 15,
    page: 1,
};

describe('DriversIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = ['view_driver', 'add_driver', 'edit_driver', 'delete_driver'];
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined ? `/admin/drivers/${name.split('.')[1]}` : `/admin/drivers/${id}`,
        );
    });

    it('creates, edits and deletes when the admin has the permissions', () => {
        render(
            <DriversIndex
                drivers={{ data: [driver], links: [], from: 1, to: 1, total: 1, last_page: 1, current_page: 1, per_page: 15 } as unknown as Paginated<DriverDetail>}
                filters={filters}
            />,
        );

        expect(screen.getByRole('link', { name: 'Create driver' })).toHaveAttribute(
            'href',
            '/admin/drivers/create',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete Existing Driver' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/drivers/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('hides mutations when the admin can only view drivers', () => {
        page.permissions = ['view_driver'];

        render(
            <DriversIndex
                drivers={{ data: [driver], links: [], from: 1, to: 1, total: 1, last_page: 1, current_page: 1, per_page: 15 } as unknown as Paginated<DriverDetail>}
                filters={filters}
            />,
        );

        expect(screen.queryByRole('link', { name: 'Create driver' })).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Delete Existing Driver' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Edit Existing Driver' }),
        ).not.toBeInTheDocument();
    });
});
