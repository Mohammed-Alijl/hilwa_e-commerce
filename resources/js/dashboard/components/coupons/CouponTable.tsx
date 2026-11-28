import { Link } from '@inertiajs/react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { CouponRow } from '@/types/coupons';

export type CouponTableProps = {
    coupons: CouponRow[];
    onDelete?: (coupon: CouponRow) => void;
    canEdit?: boolean;
};

/** Coupon list table with product, dates, type/value and permission-aware actions. */
export function CouponTable({
    coupons,
    onDelete,
    canEdit = false,
}: CouponTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<CouponRow>[] = [
        {
            id: 'productName',
            header: t('coupons.table.product'),
            cell: (coupon) => coupon.productName,
        },
        {
            id: 'startDate',
            header: t('coupons.table.startDate'),
            cell: (coupon) => coupon.startDate,
        },
        {
            id: 'endDate',
            header: t('coupons.table.endDate'),
            cell: (coupon) => coupon.endDate,
        },
        {
            id: 'discountType',
            header: t('coupons.table.type'),
            cell: (coupon) => (
                <Badge tone="neutral">
                    {coupon.discountType === 'fixed'
                        ? t('coupons.type.fixed')
                        : t('coupons.type.percent')}
                </Badge>
            ),
        },
        {
            id: 'discountValue',
            header: t('coupons.table.value'),
            cell: (coupon) => (
                <>
                    {coupon.discountValue}
                    {coupon.discountType === 'percent' ? '%' : ''}
                </>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('coupons.table.actions')}</span>,
            className: 'text-end',
            cell: (coupon) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('coupons.edit', coupon.id)}
                                aria-label={t('coupons.table.edit', { name: coupon.productName })}
                            >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </Button>
                    ) : null}
                    {onDelete ? (
                        <Button
                            variant="danger"
                            size="icon"
                            onClick={() => onDelete(coupon)}
                            aria-label={t('coupons.table.delete', { name: coupon.productName })}
                        >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable<CouponRow>
            columns={columns}
            rows={coupons}
            rowKey={(coupon) => String(coupon.id)}
            emptyTitle={t('coupons.empty')}
            emptyAction={
                <Link
                    href={route('coupons.create')}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {t('coupons.index.createCoupon')}
                </Link>
            }
        />
    );
}
