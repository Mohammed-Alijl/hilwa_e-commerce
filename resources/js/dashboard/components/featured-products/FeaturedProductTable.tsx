import { Link } from '@inertiajs/react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { FeaturedProductRow } from '@/types/featured-products';

export type FeaturedProductTableProps = {
    featuredProducts: FeaturedProductRow[];
    onDelete?: (featuredProduct: FeaturedProductRow) => void;
    canEdit?: boolean;
};

/** Featured product list table with product, dates, order, status and actions. */
export function FeaturedProductTable({
    featuredProducts,
    onDelete,
    canEdit = false,
}: FeaturedProductTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<FeaturedProductRow>[] = [
        {
            id: 'productName',
            header: t('featuredProducts.table.product'),
            cell: (item) => item.productName,
        },
        {
            id: 'startAt',
            header: t('featuredProducts.table.startAt'),
            cell: (item) => item.startAt,
        },
        {
            id: 'endAt',
            header: t('featuredProducts.table.endAt'),
            cell: (item) => item.endAt,
        },
        {
            id: 'displayOrder',
            header: t('featuredProducts.table.displayOrder'),
            cell: (item) => String(item.displayOrder),
        },
        {
            id: 'status',
            header: t('featuredProducts.table.status'),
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
            header: <span className="sr-only">{t('featuredProducts.table.actions')}</span>,
            className: 'text-end',
            cell: (item) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('featured-products.edit', item.id)}
                                aria-label={t('featuredProducts.table.edit', {
                                    name: item.productName,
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
                            onClick={() => onDelete(item)}
                            aria-label={t('featuredProducts.table.delete', {
                                name: item.productName,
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
            emptyTitle={t('featuredProducts.empty')}
            emptyAction={
                <Link
                    href={route('featured-products.create')}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {t('featuredProducts.index.createFeatured')}
                </Link>
            }
        />
    );
}
