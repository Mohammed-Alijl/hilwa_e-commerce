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
            id: 'product_name',
            header: t('coupons.index.table.product'),
            cell: (coupon) => coupon.product_name,
        },
        {
            id: 'start_date',
            header: t('coupons.index.table.startDate'),
            cell: (coupon) => coupon.start_date,
        },
        {
            id: 'end_date',
            header: t('coupons.index.table.endDate'),
            cell: (coupon) => coupon.end_date,
        },
        {
            id: 'discount_type',
            header: t('coupons.index.table.type'),
            cell: (coupon) => (
                <Badge tone="neutral">
                    {coupon.discount_type === 'fixed'
                        ? t('coupons.type.fixed')
                        : t('coupons.type.percent')}
                </Badge>
            ),
        },
        {
            id: 'discount_value',
            header: t('coupons.index.table.value'),
            cell: (coupon) => (
                <>
                    {coupon.discount_value}
                    {coupon.discount_type === 'percent' ? '%' : ''}
                </>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('coupons.index.table.actions')}</span>,
            className: 'text-end',
            cell: (coupon) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('coupons.edit', coupon.id)}
                                aria-label={t('coupons.index.table.edit', {
                                    name: coupon.product_name,
                                })}
                            >
                                <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            </Link>
                        </Button>
                    ) : null}
                    {onDelete ? (
                        <Button
                            variant="danger"
                            size="icon"
                            className="text-muted hover:text-destructive"
                            onClick={() => onDelete(coupon)}
                            aria-label={t('coupons.index.table.delete', {
                                name: coupon.product_name,
                            })}
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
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
            emptyTitle={t('coupons.index.empty')}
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
