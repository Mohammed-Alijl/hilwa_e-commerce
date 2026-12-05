import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import { usePermissions } from '@/hooks/use-permissions';
import { formatDate } from '@/lib/format';
import type { FeaturedProductRow } from '@/types/featured-products';

export type FeaturedProductTableProps = {
    featuredProducts: FeaturedProductRow[];
    onDelete?: (featuredProduct: FeaturedProductRow) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
};

/** Featured product list table with product, dates, order, status and actions. */
export function FeaturedProductTable({
    featuredProducts,
    onDelete,
    canEdit = false,
    emptyAction,
}: FeaturedProductTableProps): ReactElement {
    const { t, i18n } = useTranslation();
    const { can } = usePermissions();

    const columns: DataTableColumn<FeaturedProductRow>[] = [
        {
            id: 'product_name',
            header: t('featuredProducts.index.table.product'),
            cell: (item) =>
                can('view_product') ? (
                    <Link
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={route('products.show', item.product_id)}
                    >
                        {item.product_name}
                    </Link>
                ) : (
                    <span className="font-medium text-foreground">{item.product_name}</span>
                ),
        },
        {
            id: 'start_at',
            header: t('featuredProducts.index.table.startAt'),
            cell: (item) => formatDate(item.start_at, i18n.language),
        },
        {
            id: 'end_at',
            header: t('featuredProducts.index.table.endAt'),
            cell: (item) => formatDate(item.end_at, i18n.language),
        },
        {
            id: 'display_order',
            header: t('featuredProducts.index.table.displayOrder'),
            cell: (item) => String(item.display_order),
        },
        {
            id: 'status',
            header: t('featuredProducts.index.table.status'),
            cell: (item) => (
                <Badge tone={item.status ? 'success' : 'neutral'}>
                    {item.status
                        ? t('featuredProducts.status.active')
                        : t('featuredProducts.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('featuredProducts.index.table.actions')}</span>,
            className: 'text-end',
            cell: (item) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('featured-products.edit', item.id)}
                                aria-label={t('featuredProducts.index.table.edit', {
                                    name: item.product_name,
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
                            onClick={() => onDelete(item)}
                            aria-label={t('featuredProducts.index.table.delete', {
                                name: item.product_name,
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
        <DataTable<FeaturedProductRow>
            columns={columns}
            rows={featuredProducts}
            rowKey={(item) => String(item.id)}
            emptyTitle={t('featuredProducts.index.empty')}
            emptyAction={emptyAction}
        />
    );
}
