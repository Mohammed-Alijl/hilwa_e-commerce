import { Link, usePage } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import { usePermissions } from '@/hooks/use-permissions';
import { formatDate, formatMoney, formatNumber } from '@/lib/format';
import type { CouponRow } from '@/types/coupons';
import type { SharedData } from '@/types/inertia';

export type CouponTableProps = {
    coupons: CouponRow[];
    onView?: (coupon: CouponRow) => void;
    onDelete?: (coupon: CouponRow) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
};

/** Coupon list table with product, dates, type/value and permission-aware actions. */
export function CouponTable({
    coupons,
    onView,
    onDelete,
    canEdit = false,
    emptyAction,
}: CouponTableProps): ReactElement {
    const { t, i18n } = useTranslation();
    const { can } = usePermissions();
    const { currency } = usePage<SharedData>().props;

    const columns: DataTableColumn<CouponRow>[] = [
        {
            id: 'code',
            header: t('coupons.index.table.code'),
            cell: (coupon) =>
                onView ? (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        className="font-mono text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => onView(coupon)}
                    >
                        {coupon.code}
                    </button>
                ) : (
                    <Link
                        className="font-mono text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={route('coupons.show', coupon.id)}
                    >
                        {coupon.code}
                    </Link>
                ),
        },
        {
            id: 'product_name',
            header: t('coupons.index.table.product'),
            cell: (coupon) =>
                can('view_product') ? (
                    <Link
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={route('products.show', coupon.product_id)}
                    >
                        {coupon.product_name}
                    </Link>
                ) : (
                    coupon.product_name
                ),
        },
        {
            id: 'start_date',
            header: t('coupons.index.table.startDate'),
            cell: (coupon) => formatDate(coupon.start_date, i18n.language),
        },
        {
            id: 'end_date',
            header: t('coupons.index.table.endDate'),
            cell: (coupon) => formatDate(coupon.end_date, i18n.language),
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
            cell: (coupon) =>
                coupon.discount_type === 'fixed'
                    ? formatMoney(coupon.discount_value, i18n.language, currency)
                    : `${formatNumber(coupon.discount_value, i18n.language)}%`,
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
                                    code: coupon.code,
                                })}
                            >
                                <Pencil
                                    className="h-3.5 w-3.5"
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />
                            </Link>
                        </Button>
                    ) : null}
                    {onDelete ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-muted hover:text-destructive"
                            aria-label={t('coupons.index.table.delete', {
                                code: coupon.code,
                            })}
                            onClick={() => onDelete(coupon)}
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
            emptyAction={emptyAction}
        />
    );
}
