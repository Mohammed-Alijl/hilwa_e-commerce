import { render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CategoryDetail } from '@/types/categories';
import CategoriesShow from './Show';

const page = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: () => null,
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

const parent: CategoryDetail = {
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

const child: CategoryDetail = {
    ...parent,
    id: 6,
    name: 'Shoes',
    parent_category_id: parent.id,
    children_count: 0,
    name_translations: { en: 'Shoes' },
};

describe('CategoriesShow', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        page.permissions = ['view_category', 'edit_category'];
        vi.stubGlobal('route', (name: string, id?: number) => {
            if (id === undefined) {
                return '/admin/categories';
            }

            return name === 'categories.edit'
                ? `/admin/categories/${id}/edit`
                : `/admin/categories/${id}`;
        });
    });

    it('lists the child categories in the same table as the category list', () => {
        render(
            <CategoriesShow category={parent}>
                {[child]}
            </CategoriesShow>,
        );

        const table = screen.getByRole('table');
        expect(within(table).getByRole('link', { name: 'Shoes' })).toHaveAttribute(
            'href',
            '/admin/categories/6',
        );
        expect(within(table).getByRole('link', { name: 'Edit Shoes' })).toHaveAttribute(
            'href',
            '/admin/categories/6/edit',
        );
        expect(within(table).getByText('Display order')).toBeInTheDocument();
        expect(within(table).getByText('Color')).toBeInTheDocument();
    });

    it('shows the empty message when the category has no children', () => {
        render(<CategoriesShow category={parent}>{[]}</CategoriesShow>);

        expect(screen.getByText('No child categories.')).toBeInTheDocument();
        expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });
});
