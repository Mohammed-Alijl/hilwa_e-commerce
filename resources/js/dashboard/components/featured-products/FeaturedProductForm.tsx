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
        productId: featured?.productId ?? 0,
        startAt: featured?.startAt ?? '',
        endAt: featured?.endAt ?? '',
        displayOrder: featured?.displayOrder ?? 0,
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
                        name="productId"
                        label={t('featuredProducts.form.details.product')}
                        error={form.errors.productId}
                        required
                    >
                        <Select
                            id="productId"
                            options={props.products.map((product) => ({
                                value: String(product.id),
                                label: product.name,
                            }))}
                            placeholder={t('featuredProducts.form.details.selectProduct')}
                            value={String(form.data.productId)}
                            onValueChange={(value) =>
                                form.setData('productId', Number(value))
                            }
                        />
                        <span id="productId-error" hidden>
                            {form.errors.productId}
                        </span>
                    </FormField>
                    <FormField
                        name="startAt"
                        label={t('featuredProducts.form.details.startAt')}
                        error={form.errors.startAt}
                        required
                    >
                        <Input
                            id="startAt"
                            type="date"
                            value={form.data.startAt}
                            required
                            aria-invalid={Boolean(form.errors.startAt)}
                            aria-describedby="startAt-error"
                            onChange={(event) =>
                                form.setData('startAt', event.currentTarget.value)
                            }
                        />
                        <span id="startAt-error" hidden>{form.errors.startAt}</span>
                    </FormField>
                    <FormField
                        name="endAt"
                        label={t('featuredProducts.form.details.endAt')}
                        error={form.errors.endAt}
                        required
                    >
                        <Input
                            id="endAt"
                            type="date"
                            value={form.data.endAt}
                            required
                            aria-invalid={Boolean(form.errors.endAt)}
                            aria-describedby="endAt-error"
                            onChange={(event) =>
                                form.setData('endAt', event.currentTarget.value)
                            }
                        />
                        <span id="endAt-error" hidden>{form.errors.endAt}</span>
                    </FormField>
                    <FormField
                        name="displayOrder"
                        label={t('featuredProducts.form.details.displayOrder')}
                        error={form.errors.displayOrder}
                        required
                    >
                        <Input
                            id="displayOrder"
                            type="number"
                            min="0"
                            value={form.data.displayOrder}
                            required
                            aria-invalid={Boolean(form.errors.displayOrder)}
                            aria-describedby="displayOrder-error"
                            onChange={(event) =>
                                form.setData('displayOrder', Number(event.currentTarget.value))
                            }
                        />
                        <span id="displayOrder-error" hidden>{form.errors.displayOrder}</span>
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
                            onValueChange={(value) =>
                                form.setData('status', value === 'true')
                            }
                        />
                        <span id="status-error" hidden>{form.errors.status}</span>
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