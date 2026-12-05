import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AttributeFormData, AttributeFormProps, AttributeRow } from '@/types/attributes';
import { AttributeForm } from './AttributeForm';

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');

    return {
        useForm: (initial: AttributeFormData) => {
            const [data, setData] = React.useState(initial);

            return {
                data,
                errors: {},
                processing: false,
                setData: (field: keyof AttributeFormData, value: unknown) =>
                    setData((current) => ({ ...current, [field]: value })),
                post: vi.fn(),
                put: vi.fn(),
            };
        },
    };
});

const attribute: AttributeRow = {
    id: 5,
    name: 'Size',
    display_order: 1,
    frontend_type: 'menu',
    status: true,
    name_translations: { en: 'Size', ar: 'الحجم' },
    values: [],
};

const props: AttributeFormProps = {
    attribute,
    languages: [
        { id: 1, code: 'en', name: 'English' },
        { id: 2, code: 'ar', name: 'Arabic' },
    ],
};

const value = { id: 1, name: 'Red', frontend_type_value: '#ff0000' };

describe('AttributeForm', () => {
    it('locks the create form to English like the legacy page', () => {
        render(<AttributeForm {...props} attribute={null} />);

        const language = screen.getByRole('combobox', { name: 'Language' });
        expect(language).toBeDisabled();
        expect(language).toHaveTextContent('English (en)');
        expect(screen.getByLabelText(/^Name/)).toHaveValue('');
        expect(screen.getByRole('button', { name: 'Create attribute' })).toBeInTheDocument();
    });

    it('offers translated frontend type options', () => {
        render(<AttributeForm {...props} attribute={null} />);

        fireEvent.click(screen.getByRole('combobox', { name: 'Frontend type' }));

        expect(screen.getByRole('option', { name: 'Menu' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Image' })).toBeInTheDocument();
    });

    it('locks the type when a color attribute already has values', () => {
        render(
            <AttributeForm
                {...props}
                attribute={{
                    ...attribute,
                    frontend_type: 'color',
                    values: [value],
                }}
            />,
        );

        expect(screen.getByRole('combobox', { name: 'Frontend type' })).toBeDisabled();
    });

    it('limits an attribute with values to menu and list', () => {
        render(
            <AttributeForm
                {...props}
                attribute={{
                    ...attribute,
                    frontend_type: 'menu',
                    values: [value],
                }}
            />,
        );

        fireEvent.click(screen.getByRole('combobox', { name: 'Frontend type' }));

        expect(screen.getByRole('option', { name: 'Menu' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'List' })).toBeInTheDocument();
        expect(screen.queryByRole('option', { name: 'Color' })).not.toBeInTheDocument();
        expect(screen.queryByRole('option', { name: 'Image' })).not.toBeInTheDocument();
    });

    it('loads the selected language translation while editing', () => {
        render(<AttributeForm {...props} />);

        expect(screen.getByLabelText(/^Name/)).toHaveValue('Size');

        fireEvent.click(screen.getByRole('combobox', { name: 'Language' }));
        fireEvent.click(screen.getByRole('option', { name: 'Arabic (ar)' }));

        expect(screen.getByLabelText(/^Name/)).toHaveValue('الحجم');
    });
});
