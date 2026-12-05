import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { formatDate, formatMoney, formatNumber } from '@/lib/format';
import type { CouponsShowProps } from '@/types/coupons';
import type { SharedData } from '@/types/inertia';

/** Coupon detail page with formatted dates/value and a permission-gated edit action. */
const CouponsShow = Object.assign(
    function CouponsShowContent(props: CouponsShowProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const { currency } = usePage<SharedData>().props;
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
                            {can('edit_coupon') ? (
                                <Button asChild>
                                    <Link href={route('coupons.edit', coupon.id)}>
                                        {t('coupons.show.editCoupon')}
                                    </Link>
                                </Button>
                            ) : null}
                            <Link
                                href={route('coupons.index')}
                                className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('coupons.index.back')}
                            </Link>
                        </div>
                    </header>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('coupons.show.code')}
                            </p>
                            <p className="mt-2 font-mono text-lg font-semibold text-foreground">
                                {coupon.code}
                            </p>
                        </div>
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
                                {formatDate(coupon.start_date, i18n.language)}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('coupons.show.endDate')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {formatDate(coupon.end_date, i18n.language)}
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
                                {coupon.discount_type === 'fixed'
                                    ? formatMoney(coupon.discount_value, i18n.language, currency)
                                    : `${formatNumber(coupon.discount_value, i18n.language)}%`}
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
