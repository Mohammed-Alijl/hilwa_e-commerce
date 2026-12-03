import { fireEvent, render, screen, within } from '@testing-library/react';
import { router } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Paginated } from '@/types/models';
import type { CategorySummary } from '@/types/categories';
import CategoriesIndex from './Index';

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

const category: CategorySummary = {
    id: 5,
    name: 'Clothes',
    display_order: 1,
    color_code: '#0000ff',
    status: true,
    image_url: null,
    parent_category_id: null,
    children_count: 1,
    name_translations: { en: 'Clothes', ar: 'ملابس' },
};

const leaf: CategorySummary = {
    ...category,
    id: 6,
    name: 'Shoes',
    parent_category_id: category.id,
    children_count: 0,
};

const filters = {
    search: '',
    per_page: 15,
    page: 1,
    parent_category_id: null,
};

const paginated = {
    data: [category],
    links: [],
    from: 1,
    to: 1,
    total: 1,
    last_page: 1,
    current_page: 1,
    per_page: 15,
} as unknown as Paginated<CategorySummary>;

function paginatedWith(row: CategorySummary): Paginated<CategorySummary> {
    return { ...paginated, data: [row] };
}

describe('CategoriesIndex', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = ['view_category', 'add_category', 'edit_category', 'delete_category'];
        vi.stubGlobal(
            'route',
            (name: string, params?: number | { parent_category_id?: number }) => {
                if (name === 'categories.index') {
                    return typeof params === 'object'
                        ? `/admin/categories?parent_category_id=${params.parent_category_id}`
                        : '/admin/categories';
                }

                if (name === 'categories.child.create') {
                    return `/admin/categories/create/child/category/${params}`;
                }

                return params === undefined
                    ? `/admin/categories/${name.split('.')[1]}`
                    : `/admin/categories/${params}`;
            },
        );
    });

    it('creates, edits and deletes when the admin has the permissions', () => {
        render(<CategoriesIndex categories={paginated} filters={filters} parent={null} />);

        expect(screen.getByRole('link', { name: 'Create category' })).toHaveAttribute(
            'href',
            '/admin/categories/create',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete Clothes' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

        expect(router.delete).toHaveBeenCalledWith(
            '/admin/categories/5',
            expect.objectContaining({ preserveScroll: true }),
        );
    });

    it('links a category with children to the filtered list', () => {
        render(<CategoriesIndex categories={paginated} filters={filters} parent={null} />);

        expect(screen.getByRole('link', { name: 'View children of Clothes' })).toHaveAttribute(
            'href',
            '/admin/categories?parent_category_id=5',
        );
    });

    it('hides the children link when the category has no children', () => {
        render(<CategoriesIndex categories={paginatedWith(leaf)} filters={filters} parent={null} />);

        expect(
            screen.queryByRole('link', { name: 'View children of Shoes' }),
        ).not.toBeInTheDocument();
    });

    it('shows the parent breadcrumb and creates children under that parent', () => {
        render(<CategoriesIndex categories={paginatedWith(leaf)} filters={filters} parent={category} />);

        expect(screen.getByRole('link', { name: 'Categories' })).toHaveAttribute(
            'href',
            '/admin/categories',
        );
        expect(
            screen.getByText('Clothes', { selector: 'span[aria-current="page"]' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Create category' })).toHaveAttribute(
            'href',
            '/admin/categories/create/child/category/5',
        );
    });

    it('opens the view modal with the category details', async () => {
        render(<CategoriesIndex categories={paginated} filters={filters} parent={null} />);

        fireEvent.click(screen.getByRole('button', { name: 'Clothes' }));

        const dialog = await screen.findByRole('dialog');
        expect(within(dialog).getByText('Category details')).toBeInTheDocument();
        expect(within(dialog).getByText('#5')).toBeInTheDocument();
        expect(within(dialog).getByText('Display order')).toBeInTheDocument();
        expect(within(dialog).getByText('#0000ff')).toBeInTheDocument();
        expect(within(dialog).getByText('ملابس')).toBeInTheDocument();
    });

    it('hides mutations when the admin can only view categories', () => {
        page.permissions = ['view_category'];

        render(<CategoriesIndex categories={paginated} filters={filters} parent={null} />);

        expect(screen.queryByRole('link', { name: 'Create category' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Delete Clothes' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Edit Clothes' })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'View children of Clothes' })).toBeInTheDocument();
    });
});
