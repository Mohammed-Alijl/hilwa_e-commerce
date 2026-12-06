import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RolesFormProps } from '@/types/roles';
import { RoleForm } from './RoleForm';

const formState = vi.hoisted(() => ({
    data: { name: '', permission: [] as string[] },
    errors: {} as Record<string, string>,
    processing: false,
    setData: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
}));

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');
    return {
        Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
            <a href={href}>{children}</a>
        ),
        useForm: (initial: { name: string; permission: string[] }) => {
            const [data, setState] = React.useState(initial);
            formState.data = data;

            return {
                data,
                errors: formState.errors,
                processing: formState.processing,
                setData: (field: 'name' | 'permission', value: string | string[]) => {
                    formState.setData(field, value);
                    setState((current) => ({ ...current, [field]: value }));
                },
                post: formState.post,
                put: formState.put,
            };
        },
    };
});

const props: RolesFormProps = {
    permissions: [
        { id: 1, name: 'view_product', guard_name: 'admin' },
        { id: 2, name: 'add_product', guard_name: 'admin' },
        { id: 3, name: 'view_role', guard_name: 'admin' },
    ],
};

describe('RoleForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        formState.errors = {};
        formState.processing = false;
        vi.stubGlobal('route', (name: string) => `/admin/${name.replace('.', '/')}`);
    });

    it('toggles several permission grants and submits them as an array', () => {
        render(<RoleForm {...props} />);

        const viewProduct = screen.getByRole('checkbox', { name: 'view_product' });
        const addProduct = screen.getByRole('checkbox', { name: 'add_product' });

        expect(viewProduct).not.toBeChecked();
        fireEvent.click(viewProduct);
        fireEvent.click(addProduct);

        expect(formState.data.permission).toEqual(['view_product', 'add_product']);
        expect(formState.setData).toHaveBeenCalledWith('permission', ['view_product']);
        expect(formState.setData).toHaveBeenCalledWith('permission', [
            'view_product',
            'add_product',
        ]);

        fireEvent.click(viewProduct);
        expect(formState.data.permission).toEqual(['add_product']);

        const form = screen.getByRole('button', { name: 'Create role' }).closest('form');
        expect(form).not.toBeNull();
        if (!form) throw new Error('Role form is missing');
        fireEvent.submit(form);
        expect(formState.post).toHaveBeenCalledWith('/admin/roles/store', {
            preserveScroll: true,
        });
    });

    it('checks the grants already assigned to an edited role', () => {
        render(
            <RoleForm
                {...props}
                role={{
                    id: 9,
                    name: 'Catalog viewer',
                    guard_name: 'admin',
                    permissions: ['view_role', 'view_product'],
                }}
            />,
        );

        expect(screen.getByRole('checkbox', { name: 'view_product' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'view_role' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'add_product' })).not.toBeChecked();
    });
});
