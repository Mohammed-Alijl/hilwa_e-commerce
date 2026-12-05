import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { AttributeRow } from '@/types/attributes';

export type AttributeTableProps = {
    attributes: AttributeRow[];
    onDelete?: (attribute: AttributeRow) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
    onView?: (attribute: AttributeRow) => void;
};

/** Attribute list table with frontend type, status and permission-aware actions. */
export function AttributeTable({
    attributes,
    onDelete,
    canEdit = false,
    emptyAction,
    onView,
}: AttributeTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<AttributeRow>[] = [
        {
            id: 'name',
            header: t('attributes.table.name'),
            cell: (attribute) =>
                onView ? (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => onView(attribute)}
                    >
                        {attribute.name}
                    </button>
                ) : (
                    <Link
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={route('attributes.show', attribute.id)}
                    >
                        {attribute.name}
                    </Link>
                ),
        },
        {
            id: 'display_order',
            header: t('attributes.table.displayOrder'),
            cell: (attribute) => attribute.display_order,
        },
        {
            id: 'frontend_type',
            header: t('attributes.table.frontendType'),
            cell: (attribute) => attribute.frontend_type,
        },
        {
            id: 'status',
            header: t('attributes.table.status'),
            cell: (attribute) => (
                <Badge tone={attribute.status ? 'success' : 'neutral'}>
                    {attribute.status
                        ? t('attributes.status.active')
                        : t('attributes.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('attributes.table.actions')}</span>,
            className: 'text-end',
            cell: (attribute) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('attributes.edit', attribute.id)}
                                aria-label={t('attributes.table.edit', { name: attribute.name })}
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
                            aria-label={t('attributes.table.delete', { name: attribute.name })}
                            onClick={() => onDelete(attribute)}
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
            rows={attributes}
            rowKey={(attribute) => String(attribute.id)}
            emptyTitle={t('attributes.empty.title')}
            emptyDescription={t('attributes.empty.description')}
            emptyAction={emptyAction}
        />
    );
}
