import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { FeaturedProductFormData, FeaturedProductsFormProps } from '@/types/featured-products';

function initialValues(props: FeaturedProductsFormProps): FeaturedProductFormData {
    const featured = props.featuredProduct;
    return {
        product_id: featured?.product_id ?? null,
        start_at: featured?.start_at ?? '',
        end_at: featured?.end_at ?? '',
        display_order: featured?.display_order ?? 0,
        status: featured?.status ?? true,
    };
}

/** Featured product create/edit form with product select, dates, order and status. */
export function FeaturedProductForm(props: FeaturedProductsFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.featuredProduct !== undefined;
    const form = useForm<FeaturedProductFormData>(initialValues(props));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { preserveScroll: true };

        if (editing && props.featuredProduct) {
            form.put(route('featured-products.update', props.featuredProduct.id), options);
        } else {
            form.post(route('featured-products.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {editing
                            ? t('featuredProducts.form.edit.title')
                            : t('featuredProducts.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="product_id"
                        label={t('featuredProducts.form.details.product')}
                        error={form.errors.product_id}
                        required
                    >
                        <Select
                            id="product_id"
                            options={props.products.map((product) => ({
                                value: String(product.id),
                                label: product.name,
                            }))}
                            placeholder={t('featuredProducts.form.details.selectProduct')}
                            value={
                                form.data.product_id === null ? '' : String(form.data.product_id)
                            }
                            required
                            aria-invalid={Boolean(form.errors.product_id)}
                            aria-describedby="product_id-error"
                            onValueChange={(value) => form.setData('product_id', Number(value))}
                        />
                        <span id="product_id-error" hidden>
                            {form.errors.product_id}
                        </span>
                    </FormField>
                    <FormField
                        name="start_at"
                        label={t('featuredProducts.form.details.startAt')}
                        error={form.errors.start_at}
                        required
                    >
                        <Input
                            id="start_at"
                            type="date"
                            value={form.data.start_at}
                            required
                            aria-invalid={Boolean(form.errors.start_at)}
                            aria-describedby="start_at-error"
                            onChange={(event) =>
                                form.setData('start_at', event.currentTarget.value)
                            }
                        />
                        <span id="start_at-error" hidden>
                            {form.errors.start_at}
                        </span>
                    </FormField>
                    <FormField
                        name="end_at"
                        label={t('featuredProducts.form.details.endAt')}
                        error={form.errors.end_at}
                        required
                    >
                        <Input
                            id="end_at"
                            type="date"
                            value={form.data.end_at}
                            required
                            aria-invalid={Boolean(form.errors.end_at)}
                            aria-describedby="end_at-error"
                            onChange={(event) => form.setData('end_at', event.currentTarget.value)}
                        />
                        <span id="end_at-error" hidden>
                            {form.errors.end_at}
                        </span>
                    </FormField>
                    <FormField
                        name="display_order"
                        label={t('featuredProducts.form.details.displayOrder')}
                        error={form.errors.display_order}
                        required
                    >
                        <Input
                            id="display_order"
                            type="number"
                            min="0"
                            value={form.data.display_order}
                            required
                            aria-invalid={Boolean(form.errors.display_order)}
                            aria-describedby="display_order-error"
                            onChange={(event) =>
                                form.setData('display_order', Number(event.currentTarget.value))
                            }
                        />
                        <span id="display_order-error" hidden>
                            {form.errors.display_order}
                        </span>
                    </FormField>
                    <FormField
                        name="status"
                        label={t('featuredProducts.form.details.status')}
                        error={form.errors.status}
                        required
                    >
                        <Select
                            id="status"
                            options={[
                                { value: 'true', label: t('featuredProducts.status.active') },
                                { value: 'false', label: t('featuredProducts.status.inactive') },
                            ]}
                            placeholder={t('featuredProducts.form.details.selectStatus')}
                            value={String(form.data.status)}
                            onValueChange={(value) => form.setData('status', value === 'true')}
                        />
                        <span id="status-error" hidden>
                            {form.errors.status}
                        </span>
                    </FormField>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('featured-products.index')}>
                        {t('featuredProducts.form.cancel')}
                    </Link>
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('featuredProducts.form.saving')
                        : editing
                          ? t('featuredProducts.form.saveChanges')
                          : t('featuredProducts.form.createFeatured')}
                </Button>
            </div>
        </form>
    );
}
