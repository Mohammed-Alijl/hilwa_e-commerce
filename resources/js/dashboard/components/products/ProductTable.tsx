import { Link, usePage } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { SharedData } from '@/types/inertia';
import type { ProductSummary } from '@/types/products';

const STOCK_KEYS: Record<string, string> = {
    '0': 'inStock',
    '1': 'outOfStock',
    '2': 'twoToThreeDays',
    '3': 'fourToSevenDays',
};

export type ProductTableProps = {
    products: ProductSummary[];
    onDelete?: (product: ProductSummary) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
};

/** Product catalog table with image, price, stock and permission-aware actions. */
export function ProductTable({
    products,
    onDelete,
    canEdit = false,
    emptyAction,
}: ProductTableProps): ReactElement {
    const { t, i18n } = useTranslation();
    const { currency } = usePage<SharedData>().props;
    const money = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency,
        maximumFractionDigits: 2,
    });

    const columns: DataTableColumn<ProductSummary>[] = [
        {
            id: 'image',
            header: <span className="sr-only">{t('products.table.image')}</span>,
            className: 'w-12',
            cell: (product) =>
                product.image_url ? (
                    <img
                        src={product.image_url}
                        alt=""
                        className="h-9 w-9 rounded-lg object-cover"
                    />
                ) : (
                    <span
                        className="block h-9 w-9 rounded-lg bg-surface-muted"
                        aria-hidden="true"
                    />
                ),
        },
        {
            id: 'name',
            header: t('products.table.name'),
            cell: (product) => (
                <Link
                    className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    href={route('products.show', product.id)}
                >
                    {product.name}
                </Link>
            ),
        },
        { id: 'sku', header: t('products.table.sku'), cell: (product) => product.sku },
        {
            id: 'category',
            header: t('products.table.category'),
            cell: (product) => product.category ?? '—',
        },
        { id: 'unit', header: t('products.table.unit'), cell: (product) => product.unit ?? '—' },
        {
            id: 'price',
            header: t('products.table.price'),
            cell: (product) => (
                <span className="tabular-nums">{money.format(product.effective_price)}</span>
            ),
        },
        {
            id: 'stock',
            header: t('products.table.stock'),
            cell: (product) => <span className="tabular-nums">{product.stock_quantity}</span>,
        },
        {
            id: 'stock_status',
            header: t('products.table.stockStatus'),
            cell: (product) => t(`products.stock.${STOCK_KEYS[product.stock_status] ?? 'inStock'}`),
        },
        {
            id: 'status',
            header: t('products.table.status'),
            cell: (product) => (
                <Badge tone={product.status ? 'success' : 'neutral'}>
                    {product.status ? t('products.status.active') : t('products.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('products.table.actions')}</span>,
            className: 'text-end',
            cell: (product) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('products.edit', product.id)}
                                aria-label={t('products.table.edit', { name: product.name })}
                            >
                                <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            </Link>
                        </Button>
                    ) : null}
                    {onDelete ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-muted hover:text-destructive"
                            aria-label={t('products.table.delete', { name: product.name })}
                            onClick={() => onDelete(product)}
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable
            columns={columns}
            rows={products}
            rowKey={(product) => String(product.id)}
            emptyTitle={t('products.empty.title')}
            emptyDescription={t('products.empty.description')}
            emptyAction={emptyAction}
        />
    );
}
