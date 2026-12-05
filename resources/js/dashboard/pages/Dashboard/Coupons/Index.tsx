import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CouponFilters } from '@/components/coupons/CouponFilters';
import { CouponShowModal } from '@/components/coupons/CouponShowModal';
import { CouponTable } from '@/components/coupons/CouponTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CouponRow, CouponsIndexProps } from '@/types/coupons';

/** Coupon list with server-owned search, pagination and permission-gated actions. */
const CouponsIndex = Object.assign(
    function CouponsIndexContent({ coupons, filters }: CouponsIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [couponToShow, setCouponToShow] = useState<CouponRow | null>(null);
        const [couponToDelete, setCouponToDelete] = useState<CouponRow | null>(null);
        const canCreate = can('add_coupon');
        const canEdit = can('edit_coupon');

        function confirmDelete(): void {
            if (!couponToDelete) {
                return;
            }

            router.delete(route('coupons.destroy', couponToDelete.id), {
                preserveScroll: true,
                onFinish: () => setCouponToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('coupons.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('coupons.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('coupons.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('coupons.create')}>
                                    {t('coupons.index.createCoupon')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <CouponFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {coupons.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('coupons.index.results', {
                                    from: number.format(coupons.from ?? 0),
                                    to: number.format(coupons.to ?? 0),
                                    total: number.format(coupons.total),
                                })}
                            </div>
                        ) : null}
                        <CouponTable
                            coupons={coupons.data}
                            canEdit={canEdit}
                            onView={setCouponToShow}
                            onDelete={can('delete_coupon') ? setCouponToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('coupons.create')}>
                                            {t('coupons.index.createCoupon')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {coupons.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={coupons.links} />
                            </div>
                        ) : null}
                    </Card>

                    <CouponShowModal coupon={couponToShow} onClose={() => setCouponToShow(null)} />

                    <ConfirmDialog
                        open={couponToDelete !== null}
                        title={t('coupons.dialog.delete.title')}
                        description={t('coupons.dialog.delete.description', {
                            code: couponToDelete?.code ?? '',
                            product: couponToDelete?.product_name ?? '',
                        })}
                        confirmLabel={t('coupons.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setCouponToDelete(null);
                            }
                        }}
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
