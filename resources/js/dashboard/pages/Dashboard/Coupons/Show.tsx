import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CouponsShowProps } from '@/types/coupons';

/** Renders the coupon show page. */
const CouponsShow = Object.assign(
    function CouponsShowContent(props: CouponsShowProps) {
        const { t } = useTranslation();
        const coupon = props.coupon;

        return (
            <>
                <Head title={t('coupons.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('coupons.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('coupons.show.description')}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={route('coupons.edit', coupon.id)}
                                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('coupons.show.editCoupon')}
                            </a>
                            <a
                                href={route('coupons.index')}
                                className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('coupons.index.back')}
                            </a>
                        </div>
                    </header>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('coupons.show.product')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {coupon.product_name}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('coupons.show.startDate')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {coupon.start_date}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('coupons.show.endDate')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {coupon.end_date}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('coupons.show.type')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {coupon.discount_type === 'fixed'
                                    ? t('coupons.type.fixed')
                                    : t('coupons.type.percent')}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('coupons.show.value')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {coupon.discount_value}
                                {coupon.discount_type === 'percent' ? '%' : ''}
                            </p>
                        </div>
                    </div>
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default CouponsShow;
