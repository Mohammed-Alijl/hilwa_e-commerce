import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import { formatMobile } from '@/lib/format';
import type { DriverDetail } from '@/types/drivers';

export type DriverTableProps = {
    drivers: DriverDetail[];
    onDelete?: (driver: DriverDetail) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
    onView?: (driver: DriverDetail) => void;
};

/** Driver list table with contact info, status and permission-aware actions. */
export function DriverTable({
    drivers,
    onDelete,
    canEdit = false,
    emptyAction,
    onView,
}: DriverTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<DriverDetail>[] = [
        {
            id: 'image',
            header: <span className="sr-only">{t('drivers.table.image')}</span>,
            className: 'w-12',
            cell: (driver) =>
                driver.image_url ? (
                    <img
                        src={driver.image_url}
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
            header: t('drivers.table.name'),
            cell: (driver) =>
                onView ? (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => onView(driver)}
                    >
                        {driver.name}
                    </button>
                ) : (
                    <Link
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={route('drivers.show', driver.id)}
                    >
                        {driver.name}
                    </Link>
                ),
        },
        { id: 'email', header: t('drivers.table.email'), cell: (driver) => driver.email },
        {
            id: 'mobile_number',
            header: t('drivers.table.mobileNumber'),
            cell: (driver) => formatMobile(driver.mobile_number),
        },
        { id: 'state', header: t('drivers.table.state'), cell: (driver) => driver.state_name || '—' },
        { id: 'city', header: t('drivers.table.city'), cell: (driver) => driver.city_name || '—' },
        { id: 'zone', header: t('drivers.table.zone'), cell: (driver) => driver.zone_name || '—' },
        {
            id: 'status',
            header: t('drivers.table.status'),
            cell: (driver) => (
                <Badge tone={driver.status ? 'success' : 'neutral'}>
                    {driver.status ? t('drivers.status.active') : t('drivers.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('drivers.table.actions')}</span>,
            className: 'text-end',
            cell: (driver) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('drivers.edit', driver.id)}
                                aria-label={t('drivers.table.edit', { name: driver.name })}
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
                            aria-label={t('drivers.table.delete', { name: driver.name })}
                            onClick={() => onDelete(driver)}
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
            rows={drivers}
            rowKey={(driver) => String(driver.id)}
            emptyTitle={t('drivers.empty.title')}
            emptyDescription={t('drivers.empty.description')}
            emptyAction={emptyAction}
        />
    );
}
