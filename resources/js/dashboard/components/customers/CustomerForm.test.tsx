import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomerForm } from './CustomerForm';
import type { CustomerDetail, CustomerFormData, CustomerFormProps } from '@/types/customers';

const forms = vi.hoisted(() => ({
    post: vi.fn(),
    put: vi.fn(),
    transform: null as ((data: CustomerFormData) => Record<string, unknown>) | null,
    payload: null as Record<string, unknown> | null,
    errors: {} as Record<string, string>,
}));

const http = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('axios', () => ({ default: { get: http.get } }));

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');

    return {
        usePage: () => ({ props: { errors: forms.errors } }),
        useForm: (initial: CustomerFormData) => {
            const [data, setData] = React.useState(initial);

            return {
                data,
                errors: {},
                processing: false,
                setData: (field: keyof CustomerFormData, value: unknown) =>
                    setData((current) => ({ ...current, [field]: value })),
                transform: (callback: (data: CustomerFormData) => Record<string, unknown>) => {
                    forms.transform = callback;
                },
                post: (url: string) => {
                    forms.payload = forms.transform?.(data) ?? null;
                    forms.post(url);
                },
                put: (url: string) => {
                    forms.payload = forms.transform?.(data) ?? null;
                    forms.put(url);
                },
            };
        },
    };
});

const customer: CustomerDetail = {
    id: 5,
    name: 'Existing Customer',
    email: 'customer@example.test',
    mobile_number: '11112222',
    status: true,
    image_url: null,
    created_at: '2026-01-05T10:00:00+00:00',
    addresses: [
        {
            id: 9,
            latitude: 24.7136,
            longitude: 46.6753,
            district: 'Al Olaya',
            street: 'King Fahd Road',
            address_one: 'Building 12',
            address_two: 'Floor 3',
            postal_code: '12211',
            is_default: true,
            address_type_id: 1,
            address_type_name: 'home',
            city_id: 1,
            city_name: 'Riyadh',
            state_name: 'Riyadh',
            use_for: 'delivery',
            status: true,
        },
    ],
};

const props: CustomerFormProps = {
    customer,
    states: [],
    address_types: [
        { id: 1, name: 'home' },
        { id: 2, name: 'office' },
    ],
    country: 'Saudi Arabia',
    use_for_types: ['delivery', 'billing'],
};

describe('CustomerForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        forms.transform = null;
        forms.payload = null;
        vi.stubGlobal('route', (name: string, id?: number) =>
            id === undefined ? `/${name.replace('.', '/')}` : `/customers/${id}`,
        );
    });

    it('submits removed existing addresses in deleted_address_ids', () => {
        render(<CustomerForm {...props} />);

        expect(screen.getByLabelText(/Latitude/)).toHaveValue('24.7136');
        fireEvent.click(screen.getByRole('button', { name: 'Remove address 1' }));
        fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

        expect(forms.post).toHaveBeenCalledWith('/customers/5');
        expect(forms.payload).toMatchObject({
            _method: 'put',
            address_id: [],
            latitude: [],
            longitude: [],
            deleted_address_ids: [9],
        });
    });

    it('fills a new address from the location lookup and submits coordinates', async () => {
        http.get.mockResolvedValue({
            data: {
                address: 'Building 12',
                district: 'Al Olaya',
                street: 'King Fahd Road',
                postal_code: '12211',
                state: 'Riyadh',
                city: 'Riyadh',
            },
        });

        render(<CustomerForm {...props} customer={undefined} />);

        fireEvent.click(screen.getByRole('button', { name: 'Add address' }));
        fireEvent.change(screen.getByLabelText(/Latitude/), { target: { value: '24.7' } });
        fireEvent.change(screen.getByLabelText(/Longitude/), { target: { value: '46.6' } });
        fireEvent.click(screen.getByRole('button', { name: 'Look up location' }));

        await waitFor(() =>
            expect(screen.getByLabelText('Address One')).toHaveValue('Building 12'),
        );

        fireEvent.submit(
            screen
                .getByRole('button', { name: 'Create customer' })
                .closest('form') as HTMLFormElement,
        );

        expect(forms.post).toHaveBeenCalledWith('/customers/store');
        expect(forms.payload).toMatchObject({
            address_id: [0],
            latitude: [24.7],
            longitude: [46.6],
            address_two: [''],
            deleted_address_ids: [],
        });
    });
});
