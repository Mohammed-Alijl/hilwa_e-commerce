import { fireEvent, render, screen } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AttributeSummary } from '@/types/attributes';
import AttributesIndex from './Index';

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

const attribute: AttributeSummary = {
    id: 5,
    name: 'Size',
    display_order: 1,
    frontend_type: 'menu',
    status: true,
};

describe('AttributesIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = [
            'view_attribute',
            'add_attribute',
            'edit_attribute',
            'delete_attribute',
        ];
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined
                ? `/admin/attributes/${name.split('.')[1]}`
                : `/admin/attributes/${id}`,
        );
    });

    it('creates, edits and deletes when the admin has the permissions', () => {
        render(<AttributesIndex attributes={[attribute]} />);

        expect(screen.getByRole('link', { name: 'Create attribute' })).toHaveAttribute(
            'href',
            '/admin/attributes/create',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete Size' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/attributes/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('hides mutations when the admin can only view attributes', () => {
        page.permissions = ['view_attribute'];

        render(<AttributesIndex attributes={[attribute]} />);

        expect(screen.queryByRole('link', { name: 'Create attribute' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Delete Size' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Edit Size' })).not.toBeInTheDocument();
    });
});
