import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DriverForm } from './DriverForm';
import type { DriverFormData, DriverFormProps } from '@/types/drivers';

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');
    return {
        useForm: (initial: DriverFormData) => {
            const [data, setData] = React.useState(initial);
            return {
                data,
                errors: {},
                processing: false,
                setData: (field: keyof DriverFormData, value: unknown) =>
                    setData((current) => ({ ...current, [field]: value })),
                post: vi.fn(),
                put: vi.fn(),
            };
        },
    };
});

vi.mock('@/components/ui/file-upload', () => ({
    FileUpload: () => <div />,
}));

const props: DriverFormProps = {
    driver: null,
    states: [],
    zones: [{ id: 7, name: 'North Zone' }],
};

describe('DriverForm', () => {
    beforeEach(() => {
        vi.stubGlobal('route', (name: string) => `/${name.replace('.', '/')}`);
    });

    it('renders the zone lookup choices', () => {
        render(<DriverForm {...props} />);

        fireEvent.click(screen.getByRole('combobox', { name: /Zone/ }));
        expect(screen.getByRole('option', { name: 'North Zone' })).toBeInTheDocument();
    });
});
