import { Link } from '@inertiajs/react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { TimeslotRow } from '@/types/timeslots';

type Props = {
    timeslots: TimeslotRow[];
    canEdit?: boolean;
    onDelete?: (row: TimeslotRow) => void;
    emptyAction?: ReactNode;
};

export function TimeslotTable({
    timeslots,
    canEdit = false,
    onDelete,
    emptyAction,
}: Props): ReactElement {
    const { t } = useTranslation();
    const columns: DataTableColumn<TimeslotRow>[] = [
        { id: 'day', header: t('timeslots.table.day'), cell: (row) => row.day_name ?? '—' },
        { id: 'start', header: t('timeslots.table.startTime'), cell: (row) => row.start_time },
        { id: 'end', header: t('timeslots.table.endTime'), cell: (row) => row.end_time },
        { id: 'total', header: t('timeslots.table.totalOrder'), cell: (row) => row.total_order },
        {
            id: 'display',
            header: t('timeslots.table.displayOrder'),
            cell: (row) => row.display_order,
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('timeslots.table.actions')}</span>,
            className: 'text-end',
            cell: (row) => (
                <div className="flex items-center justify-end gap-1">
                    <Button asChild variant="ghost" size="icon">
                        <Link
                            href={route('timeslots.show', row.id)}
                            aria-label={t('timeslots.table.view', { name: row.day_name ?? row.id })}
                        >
                            <Eye className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Link>
                    </Button>
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('timeslots.edit', row.id)}
                                aria-label={t('timeslots.table.edit', {
                                    name: row.day_name ?? row.id,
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
                            onClick={() => onDelete(row)}
                            aria-label={t('timeslots.table.delete', {
                                name: row.day_name ?? row.id,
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
        <DataTable<TimeslotRow>
            columns={columns}
            rows={timeslots}
            rowKey={(row) => String(row.id)}
            emptyTitle={t('timeslots.empty')}
            emptyAction={emptyAction}
        />
    );
}
