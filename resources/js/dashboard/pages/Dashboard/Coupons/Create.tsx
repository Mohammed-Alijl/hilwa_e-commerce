import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CouponForm } from '@/components/coupons/CouponForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CouponsFormProps } from '@/types/coupons';

/** Renders the coupon create page. */
const CouponsCreate = Object.assign(
    function CouponsCreateContent(props: CouponsFormProps) {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('coupons.form.create.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('coupons.form.create.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('coupons.form.create.description')}
                            </p>
                        </div>
                        <Link
                            href={route('coupons.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('coupons.index.back')}
                        </Link>
                    </header>
                    <CouponForm products={props.products} />
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default CouponsCreate;
