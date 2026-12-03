import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CategoryFormData, CategoryFormProps, CategorySummary } from '@/types/categories';
import { CategoryForm } from './CategoryForm';

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');

    return {
        useForm: (initial: CategoryFormData) => {
            const [data, setData] = React.useState(initial);

            return {
                data,
                errors: {},
                processing: false,
                setData: (field: keyof CategoryFormData, value: unknown) =>
                    setData((current) => ({ ...current, [field]: value })),
                post: vi.fn(),
                put: vi.fn(),
            };
        },
    };
});

function summary(id: number, name: string): CategorySummary {
    return {
        id,
        name,
        display_order: 1,
        color_code: '#0000ff',
        status: true,
        image_url: null,
        parent_category_id: null,
        children_count: 0,
        name_translations: { en: name },
    };
}

const props: CategoryFormProps = {
    category: {
        ...summary(5, 'Clothes'),
        name_translations: { en: 'Clothes', ar: 'ملابس' },
    },
    categories: [summary(5, 'Clothes'), summary(6, 'Shoes')],
    languages: [
        { id: 1, code: 'en', name: 'English' },
        { id: 2, code: 'ar', name: 'Arabic' },
    ],
};

describe('CategoryForm', () => {
    beforeEach(() => {
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined ? `/admin/${name}` : `/admin/categories/${id}`,
        );
    });

    it('loads the selected language translation while editing', () => {
        render(<CategoryForm {...props} />);

        expect(screen.getByLabelText(/^Name/)).toHaveValue('Clothes');

        fireEvent.click(screen.getByRole('combobox', { name: 'Language' }));
        fireEvent.click(screen.getByRole('option', { name: 'Arabic (ar)' }));

        expect(screen.getByLabelText(/^Name/)).toHaveValue('ملابس');
    });

    it('does not offer the edited category as its own parent', () => {
        render(<CategoryForm {...props} />);

        fireEvent.click(screen.getByRole('combobox', { name: 'Parent category' }));

        expect(screen.queryByRole('option', { name: 'Clothes' })).not.toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Shoes' })).toBeInTheDocument();
    });

    it('locks the create form to English like the legacy page', () => {
        render(<CategoryForm {...props} category={null} />);

        expect(screen.getByRole('combobox', { name: 'Language' })).toBeDisabled();
    });

    it('preselects the parent category when creating a child', () => {
        render(<CategoryForm {...props} category={null} parent_category_id={5} />);

        expect(screen.getByRole('combobox', { name: 'Parent category' })).toHaveTextContent(
            'Clothes',
        );
    });
});
