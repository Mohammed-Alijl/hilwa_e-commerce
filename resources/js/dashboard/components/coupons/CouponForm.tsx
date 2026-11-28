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
        productId: coupon?.productId ?? 0,
        startDate: coupon?.startDate ?? '',
        endDate: coupon?.endDate ?? '',
        discountType: coupon?.discountType ?? 'percent',
        discountValue: coupon?.discountValue ?? 0,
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
                        {editing
                            ? t('coupons.form.edit.title')
                            : t('coupons.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="productId"
                        label={t('coupons.form.details.product')}
                        error={form.errors.productId}
                        required
                    >
                        <Select
                            id="productId"
                            options={props.products.map((product) => ({
                                value: String(product.id),
                                label: product.name,
                            }))}
                            placeholder={t('coupons.form.details.selectProduct')}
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
                        name="startDate"
                        label={t('coupons.form.details.startDate')}
                        error={form.errors.startDate}
                        required
                    >
                        <Input
                            id="startDate"
                            type="date"
                            value={form.data.startDate}
                            required
                            aria-invalid={Boolean(form.errors.startDate)}
                            aria-describedby="startDate-error"
                            onChange={(event) =>
                                form.setData('startDate', event.currentTarget.value)
                            }
                        />
                        <span id="startDate-error" hidden>{form.errors.startDate}</span>
                    </FormField>
                    <FormField
                        name="endDate"
                        label={t('coupons.form.details.endDate')}
                        error={form.errors.endDate}
                        required
                    >
                        <Input
                            id="endDate"
                            type="date"
                            value={form.data.endDate}
                            required
                            aria-invalid={Boolean(form.errors.endDate)}
                            aria-describedby="endDate-error"
                            onChange={(event) =>
                                form.setData('endDate', event.currentTarget.value)
                            }
                        />
                        <span id="endDate-error" hidden>{form.errors.endDate}</span>
                    </FormField>
                    <FormField
                        name="discountType"
                        label={t('coupons.form.details.type')}
                        error={form.errors.discountType}
                        required
                    >
                        <Select
                            id="discountType"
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
                            value={form.data.discountType}
                            onValueChange={(value) =>
                                form.setData('discountType', value as 'fixed' | 'percent')
                            }
                        />
                        <span id="discountType-error" hidden>
                            {form.errors.discountType}
                        </span>
                    </FormField>
                    <FormField
                        name="discountValue"
                        label={t('coupons.form.details.value')}
                        error={form.errors.discountValue}
                        required
                    >
                        <Input
                            id="discountValue"
                            type="number"
                            step="0.01"
                            min="0"
                            value={form.data.discountValue}
                            required
                            aria-invalid={Boolean(form.errors.discountValue)}
                            aria-describedby="discountValue-error"
                            onChange={(event) =>
                                form.setData('discountValue', Number(event.currentTarget.value))
                            }
                        />
                        <span id="discountValue-error" hidden>
                            {form.errors.discountValue}
                        </span>
                    </FormField>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('coupons.index')}>
                        {t('coupons.form.cancel')}
                    </Link>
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
