import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { CouponFormData, CouponsFormProps } from '@/types/coupons';

function initialValues(props: CouponsFormProps): CouponFormData {
    const coupon = props.coupon;
    return {
        code: coupon?.code ?? '',
        product_id: coupon?.product_id ?? null,
        start_date: coupon?.start_date ?? '',
        end_date: coupon?.end_date ?? '',
        discount_type: coupon?.discount_type ?? 'percent',
        discount_value: coupon?.discount_value ?? 0,
    };
}

/** Coupon create/edit form with product select, dates, type and value. */
export function CouponForm(props: CouponsFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.coupon !== undefined;
    const form = useForm<CouponFormData>(initialValues(props));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { preserveScroll: true };

        if (editing && props.coupon) {
            form.put(route('coupons.update', props.coupon.id), options);
        } else {
            form.post(route('coupons.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {editing ? t('coupons.form.edit.title') : t('coupons.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="code"
                        label={t('coupons.form.details.code')}
                        error={form.errors.code}
                        required
                    >
                        <Input
                            id="code"
                            value={form.data.code}
                            placeholder={t('coupons.form.details.codePlaceholder')}
                            required
                            maxLength={50}
                            autoComplete="off"
                            aria-invalid={Boolean(form.errors.code)}
                            aria-describedby="code-error"
                            onChange={(event) => form.setData('code', event.currentTarget.value)}
                        />
                    </FormField>
                    <FormField
                        name="product_id"
                        label={t('coupons.form.details.product')}
                        error={form.errors.product_id}
                        required
                    >
                        <Select
                            id="product_id"
                            options={props.products.map((product) => ({
                                value: String(product.id),
                                label: product.name,
                            }))}
                            placeholder={t('coupons.form.details.selectProduct')}
                            value={
                                form.data.product_id === null ? '' : String(form.data.product_id)
                            }
                            required
                            aria-invalid={Boolean(form.errors.product_id)}
                            aria-describedby="product_id-error"
                            onValueChange={(value) => form.setData('product_id', Number(value))}
                        />
                    </FormField>
                    <FormField
                        name="start_date"
                        label={t('coupons.form.details.startDate')}
                        error={form.errors.start_date}
                        required
                    >
                        <Input
                            id="start_date"
                            type="date"
                            value={form.data.start_date}
                            required
                            aria-invalid={Boolean(form.errors.start_date)}
                            aria-describedby="start_date-error"
                            onChange={(event) =>
                                form.setData('start_date', event.currentTarget.value)
                            }
                        />
                    </FormField>
                    <FormField
                        name="end_date"
                        label={t('coupons.form.details.endDate')}
                        error={form.errors.end_date}
                        required
                    >
                        <Input
                            id="end_date"
                            type="date"
                            value={form.data.end_date}
                            required
                            aria-invalid={Boolean(form.errors.end_date)}
                            aria-describedby="end_date-error"
                            onChange={(event) =>
                                form.setData('end_date', event.currentTarget.value)
                            }
                        />
                    </FormField>
                    <FormField
                        name="discount_type"
                        label={t('coupons.form.details.type')}
                        error={form.errors.discount_type}
                        required
                    >
                        <Select
                            id="discount_type"
                            options={[
                                {
                                    value: 'fixed',
                                    label: t('coupons.type.fixed'),
                                },
                                {
                                    value: 'percent',
                                    label: t('coupons.type.percent'),
                                },
                            ]}
                            placeholder={t('coupons.form.details.selectType')}
                            value={form.data.discount_type}
                            onValueChange={(value) =>
                                form.setData('discount_type', value as 'fixed' | 'percent')
                            }
                        />
                    </FormField>
                    <FormField
                        name="discount_value"
                        label={t('coupons.form.details.value')}
                        error={form.errors.discount_value}
                        required
                    >
                        <Input
                            id="discount_value"
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={form.data.discount_type === 'percent' ? 100 : undefined}
                            value={form.data.discount_value}
                            required
                            aria-invalid={Boolean(form.errors.discount_value)}
                            aria-describedby="discount_value-error"
                            onChange={(event) =>
                                form.setData('discount_value', Number(event.currentTarget.value))
                            }
                        />
                    </FormField>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('coupons.index')}>{t('coupons.form.cancel')}</Link>
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('coupons.form.saving')
                        : editing
                          ? t('coupons.form.saveChanges')
                          : t('coupons.form.createCoupon')}
                </Button>
            </div>
        </form>
    );
}
