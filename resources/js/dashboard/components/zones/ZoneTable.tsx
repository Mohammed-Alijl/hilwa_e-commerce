import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { ZoneRow } from '@/types/zones';

export type ZoneTableProps = {
    zones: ZoneRow[];
    onDelete?: (zone: ZoneRow) => void;
    canEdit?: boolean;
};

/** Zone list table with name, city, store, status and permission-aware actions. */
export function ZoneTable({ zones, onDelete, canEdit = false }: ZoneTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<ZoneRow>[] = [
        {
            id: 'name',
            header: t('zones.table.name'),
            cell: (zone) => zone.name,
        },
        {
            id: 'city',
            header: t('zones.table.city'),
            cell: (zone) => zone.city_name,
        },
        {
            id: 'store',
            header: t('zones.table.store'),
            cell: (zone) => zone.store_name,
        },
        {
            id: 'status',
            header: t('zones.table.status'),
            cell: (zone) => (
                <Badge tone={zone.status ? 'success' : 'danger'}>
                    {zone.status ? t('zones.status.active') : t('zones.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('zones.table.actions')}</span>,
            className: 'text-end',
            cell: (zone) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('zones.edit', zone.id)}
                                aria-label={t('zones.table.edit', { name: zone.name })}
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
                            onClick={() => onDelete(zone)}
                            aria-label={t('zones.table.delete', { name: zone.name })}
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable<ZoneRow>
            columns={columns}
            rows={zones}
            rowKey={(zone) => String(zone.id)}
            emptyTitle={t('zones.empty')}
            emptyAction={
                <Link
                    href={route('zones.create')}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {t('zones.index.createZone')}
                </Link>
            }
        />
    );
}
