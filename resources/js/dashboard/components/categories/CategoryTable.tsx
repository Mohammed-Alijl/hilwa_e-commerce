import { Link } from '@inertiajs/react';
import { ListTree, Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { CategorySummary } from '@/types/categories';

export type CategoryTableProps = {
    categories: CategorySummary[];
    onDelete?: (category: CategorySummary) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
    onView?: (category: CategorySummary) => void;
};

/** Category list table with image, color, order and permission-aware actions. */
export function CategoryTable({
    categories,
    onDelete,
    canEdit = false,
    emptyAction,
    onView,
}: CategoryTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<CategorySummary>[] = [
        {
            id: 'image',
            header: <span className="sr-only">{t('categories.table.image')}</span>,
            className: 'w-12',
            cell: (category) =>
                category.image_url ? (
                    <img
                        src={category.image_url}
                        alt=""
                        className="h-9 w-9 rounded-lg object-cover"
                    />
                ) : (
                    <span
                        className="block h-9 w-9 rounded-lg bg-surface-muted"
                        aria-hidden="true"
                        style={{ backgroundColor: category.color_code }}
                    />
                ),
        },
        {
            id: 'name',
            header: t('categories.table.name'),
            cell: (category) =>
                onView ? (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => onView(category)}
                    >
                        {category.name}
                    </button>
                ) : (
                    <Link
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={route('categories.show', category.id)}
                    >
                        {category.name}
                    </Link>
                ),
        },
        {
            id: 'display_order',
            header: t('categories.table.displayOrder'),
            cell: (category) => category.display_order,
        },
        {
            id: 'color',
            header: t('categories.table.color'),
            cell: (category) => category.color_code,
        },
        {
            id: 'status',
            header: t('categories.table.status'),
            cell: (category) => (
                <Badge tone={category.status ? 'success' : 'neutral'}>
                    {category.status
                        ? t('categories.status.active')
                        : t('categories.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('categories.table.actions')}</span>,
            className: 'text-end',
            cell: (category) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('categories.edit', category.id)}
                                aria-label={t('categories.table.edit', { name: category.name })}
                            >
                                <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            </Link>
                        </Button>
                    ) : null}
                    {category.children_count > 0 ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('categories.index', {
                                    parent_category_id: category.id,
                                })}
                                aria-label={t('categories.table.children', { name: category.name })}
                            >
                                <ListTree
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
                            aria-label={t('categories.table.delete', { name: category.name })}
                            onClick={() => onDelete(category)}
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
            rows={categories}
            rowKey={(category) => String(category.id)}
            emptyTitle={t('categories.empty.title')}
            emptyDescription={t('categories.empty.description')}
            emptyAction={emptyAction}
        />
    );
}
