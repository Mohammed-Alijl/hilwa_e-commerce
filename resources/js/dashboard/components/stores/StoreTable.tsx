import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { StoreSummary } from '@/types/stores';

export type StoreTableProps = {
    stores: StoreSummary[];
    onDelete?: (store: StoreSummary) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
};

/** Store list table with contact info, hours, status and permission-aware actions. */
export function StoreTable({
    stores,
    onDelete,
    canEdit = false,
    emptyAction,
}: StoreTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<StoreSummary>[] = [
        {
            id: 'name',
            header: t('stores.table.name'),
            cell: (store) => (
                <Link
                    className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    href={route('stores.show', store.id)}
                >
                    {store.name}
                </Link>
            ),
        },
        { id: 'email', header: t('stores.table.email'), cell: (store) => store.email },
        {
            id: 'mobile_number',
            header: t('stores.table.mobileNumber'),
            cell: (store) => store.mobile_number,
        },
        {
            id: 'hours',
            header: t('stores.table.hours'),
            cell: (store) => `${store.open_time} – ${store.close_time}`,
        },
        {
            id: 'status',
            header: t('stores.table.status'),
            cell: (store) => (
                <Badge tone={store.status ? 'success' : 'neutral'}>
                    {store.status ? t('stores.status.active') : t('stores.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('stores.table.actions')}</span>,
            className: 'text-end',
            cell: (store) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('stores.edit', store.id)}
                                aria-label={t('stores.table.edit', { name: store.name })}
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
                            aria-label={t('stores.table.delete', { name: store.name })}
                            onClick={() => onDelete(store)}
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
            rows={stores}
            rowKey={(store) => String(store.id)}
            emptyTitle={t('stores.empty.title')}
            emptyDescription={t('stores.empty.description')}
            emptyAction={emptyAction}
        />
    );
}
