import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProductFormData, ProductFormProps } from '@/types/products';
import { ProductForm } from './ProductForm';

const formState = vi.hoisted(() => ({
    data: null as ProductFormData | null,
    errors: {} as Record<string, string>,
    processing: false,
    post: vi.fn(),
    transform: vi.fn(),
}));

const routerState = vi.hoisted(() => ({
    reload: vi.fn(),
}));

vi.mock('@inertiajs/react', async () => {
    const React = await vi.importActual<typeof import('react')>('react');

    return {
        router: { reload: routerState.reload },
        useForm: (initial: ProductFormData) => {
            const [data, setData] = React.useState(initial);
            formState.data = data;

            return {
                data,
                errors: formState.errors,
                hasErrors: Object.keys(formState.errors).length > 0,
                processing: formState.processing,
                setData: (
                    keyOrData:
                        | keyof ProductFormData
                        | Partial<ProductFormData>
                        | ((current: ProductFormData) => ProductFormData),
                    value?: unknown,
                ) => {
                    if (typeof keyOrData === 'function') {
                        setData((current) => keyOrData(current));
                        return;
                    }

                    if (typeof keyOrData === 'string') {
                        setData((current) => ({ ...current, [keyOrData]: value }));
                        return;
                    }

                    // Inertia v2 replaces the whole state when given an object.
                    setData(keyOrData as ProductFormData);
                },
                transform: formState.transform,
                post: formState.post,
            };
        },
    };
});

const props: ProductFormProps = {
    product: {
        id: 5,
        name: 'Water bottle',
        sku: 'SKU-5',
        price: 100,
        special_price: 80,
        effective_price: 80,
        stock_quantity: 20,
        stock_status: '0',
        status: true,
        weight_in_points: 1,
        category: 'Bottles',
        unit: 'Piece',
        image_url: null,
        name_en: 'Water bottle',
        name_ar: 'زجاجة ماء',
        description_en: 'Reusable bottle',
        description_ar: 'زجاجة قابلة لإعادة الاستخدام',
        min_quantity: 1,
        max_quantity: 10,
        category_id: 1,
        unit_id: 2,
        show_customer_app: true,
        images: [],
        discounts: [
            {
                id: 3,
                discount_type: 'fixed',
                discount_value: 5,
                start_date: '2026-01-01',
                end_date: '2026-01-31',
            },
        ],
        featured: {
            start_date: '2026-02-01',
            end_date: '2026-02-28',
            display_order: 3,
            status: true,
        },
        cities: [{ id: 3, name: 'Riyadh' }],
        related_products: [{ id: 2, name: 'Cup' }],
        attributes: [
            { id: 1, name: 'Color' },
            { id: 2, name: 'Size' },
        ],
        options: [11, 21],
        variants: [
            {
                id: 7,
                price: 55,
                quantity: 7,
                image_url: null,
                values: [
                    { id: 11, name: 'Red' },
                    { id: 21, name: 'Small' },
                ],
            },
        ],
    },
    isComplex: true,
    products: [
        { id: 2, name: 'Cup' },
        { id: 5, name: 'Water bottle' },
    ],
    categories: [{ id: 1, name: 'Bottles' }],
    units: [{ id: 2, name: 'Piece' }],
    states: [{ id: 9, name: 'Riyadh region' }],
    cities: [{ id: 3, name: 'Riyadh', state_id: 9 }],
    attributes: [
        {
            id: 1,
            name: 'Color',
            values: [
                { id: 11, name: 'Red' },
                { id: 12, name: 'Blue' },
            ],
        },
        {
            id: 2,
            name: 'Size',
            values: [{ id: 21, name: 'Small' }],
        },
    ],
};

describe('ProductForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        formState.errors = {};
        formState.processing = false;
        vi.stubGlobal('route', (name: string, id?: number) =>
            name === 'products.store' ? '/admin/products' : `/admin/products/${id}`,
        );
    });

    it('submits the legacy payload and only generates variants that are not saved', () => {
        render(<ProductForm {...props} />);

        // Radix TabsTrigger activates on mousedown, which mounts the variants panel.
        fireEvent.mouseDown(screen.getByRole('tab', { name: 'Attributes and variants' }));
        fireEvent.click(screen.getByRole('checkbox', { name: 'Blue' }));

        const variantImage = new File(['image'], 'blue.png', { type: 'image/png' });
        // Index 0 is the already-saved variant (Red+Small); index 1 is the newly
        // generated Blue+Small combination, which is what variant_price tracks.
        fireEvent.change(screen.getAllByRole('textbox', { name: 'Variant price' })[1], {
            target: { value: '60' },
        });
        fireEvent.change(screen.getAllByRole('textbox', { name: 'Variant quantity' })[1], {
            target: { value: '4' },
        });
        fireEvent.change(screen.getByLabelText(/Variant image/, { exact: false }), {
            target: { files: [variantImage] },
        });
        const form = screen.getByRole('button', { name: 'Save changes' }).closest('form');
        if (!form) {
            throw new Error('Product form is not rendered');
        }
        fireEvent.submit(form);

        expect(formState.post).toHaveBeenCalledWith('/admin/products/5', {
            forceFormData: true,
            preserveScroll: true,
        });

        const transform = formState.transform.mock.calls[0]?.[0] as (
            data: ProductFormData,
        ) => Record<string, unknown>;
        const payload = transform(formState.data as ProductFormData);

        expect(payload).toMatchObject({
            _method: 'put',
            product_type: 'complex',
            spacial_price: '80',
            attribute_id: [1, 2],
            attribute_value_id: [11, 21, 12],
            old_variant_id: [7],
            old_variant_price: ['55'],
            old_variant_quantity: ['7'],
            discount_type: ['fixed'],
            discount_value: ['5'],
            discount_date: ['2026-01-01 to 2026-01-31'],
            related_products: [2],
            states: [9],
            cities: [3],
            featured_date: '2026-02-01 to 2026-02-28',
            display_order: '3',
            featured_status: true,
            variant_price: ['60'],
            variant_quantity: ['4'],
            AttributeValues: ['Blue', 'Small'],
        });
        expect(payload.variant_image).toEqual([variantImage]);
    });

    it('keeps the rest of the form when a discount row is added', () => {
        render(<ProductForm {...props} />);

        fireEvent.mouseDown(screen.getByRole('tab', { name: 'Discounts' }));
        fireEvent.click(screen.getByRole('button', { name: 'Add discount' }));

        expect(screen.getAllByRole('textbox', { name: 'Discount value' })).toHaveLength(2);

        const form = screen.getByRole('button', { name: 'Save changes' }).closest('form');

        if (!form) {
            throw new Error('Product form is not rendered');
        }

        fireEvent.submit(form);

        const transform = formState.transform.mock.calls[0]?.[0] as (
            data: ProductFormData,
        ) => Record<string, unknown>;
        const payload = transform(formState.data as ProductFormData);

        expect(payload).toMatchObject({
            name_en: 'Water bottle',
            related_products: [2],
            cities: [3],
            discount_type: ['fixed', 'fixed'],
            discount_value: ['5', ''],
            discount_date: ['2026-01-01 to 2026-01-31', ''],
        });
    });

    it('posts a simple product without the featured fields', () => {
        render(<ProductForm {...props} product={null} isComplex={false} />);

        const form = screen.getByRole('button', { name: 'Create product' }).closest('form');

        if (!form) {
            throw new Error('Product form is not rendered');
        }

        fireEvent.submit(form);

        expect(formState.post).toHaveBeenCalledWith('/admin/products', {
            forceFormData: true,
            preserveScroll: true,
        });

        const transform = formState.transform.mock.calls[0]?.[0] as (
            data: ProductFormData,
        ) => Record<string, unknown>;
        const payload = transform(formState.data as ProductFormData);

        expect(payload).not.toHaveProperty('featured_date');
        expect(payload).not.toHaveProperty('display_order');
        expect(payload).not.toHaveProperty('featured_status');
        expect(payload).not.toHaveProperty('_method');
        expect(payload).toMatchObject({ product_type: 'simple', attribute_id: [] });
    });

    it('reloads the attribute lookup when switching to complex with none loaded', () => {
        render(<ProductForm {...props} product={null} isComplex={false} attributes={[]} />);

        fireEvent.click(screen.getByRole('combobox', { name: 'Product type' }));
        fireEvent.click(screen.getByRole('option', { name: 'Complex' }));

        expect(routerState.reload).toHaveBeenCalledWith({ only: ['attributes'] });
    });

    it('opens the tab that owns the first validation error', () => {
        formState.errors = { discount_value: 'The discount value field is required.' };

        render(<ProductForm {...props} />);

        expect(screen.getByRole('tab', { name: 'Discounts' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
    });
});
