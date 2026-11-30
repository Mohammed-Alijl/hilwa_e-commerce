import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreForm } from './StoreForm';
import type { StoreFormData, StoreFormProps } from '@/types/stores';

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');
    return {
        useForm: (initial: StoreFormData) => {
            const [data, setData] = React.useState(initial);
            return {
                data,
                errors: {},
                processing: false,
                setData: (field: keyof StoreFormData, value: unknown) =>
                    setData((current) => ({ ...current, [field]: value })),
                post: vi.fn(),
                put: vi.fn(),
            };
        },
    };
});

const props: StoreFormProps = {
    store: null,
    languages: [{ id: 1, code: 'en', name: 'English' }],
    states: [],
};

describe('StoreForm', () => {
    beforeEach(() => {
        vi.stubGlobal('route', (name: string) => `/${name.replace('.', '/')}`);
    });

    it('renders the language lookup choices', () => {
        render(<StoreForm {...props} />);

        fireEvent.click(screen.getByRole('combobox', { name: /Language/ }));
        expect(screen.getByRole('option', { name: 'English' })).toBeInTheDocument();
    });
});
