import { Head, router, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { CouponTable } from '@/components/coupons/CouponTable';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CouponsIndexProps } from '@/types/coupons';

/** Renders the coupons index page with delete confirmation. */
const CouponsIndex = Object.assign(
    function CouponsIndexContent(props: CouponsIndexProps) {
        const { t } = useTranslation();
        const deleteForm = useForm<{ couponId: number | null }>({
            couponId: null,
        });

        function handleDelete(coupon: { id: number; productName: string }): void {
            deleteForm.setData('couponId', coupon.id);
        }

        function confirmDelete(): void {
            router.delete(route('coupons.destroy', deleteForm.data.couponId ?? 0), {
                preserveState: true,
                onSuccess: () => {
                    deleteForm.reset();
                },
            });
        }

        return (
            <>
                <Head title={t('coupons.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('coupons.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('coupons.index.description')}
                            </p>
                        </div>
                        <a
                            href={route('coupons.create')}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('coupons.index.createCoupon')}
                        </a>
                    </header>
                    <CouponTable
                        coupons={props.coupons}
                        onDelete={handleDelete}
                        canEdit
                    />
                    <ConfirmDialog
                        open={deleteForm.data.couponId !== null}
                        onOpenChange={(open) => {
                            if (!open) deleteForm.reset();
                        }}
                        onConfirm={confirmDelete}
                        title={t('coupons.dialog.delete.title')}
                        description={t('coupons.dialog.delete.description')}
                        confirmLabel={t('coupons.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                    />
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default CouponsIndex;
