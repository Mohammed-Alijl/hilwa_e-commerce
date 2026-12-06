import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { UnitSummary } from '@/types/units';

export type UnitTableProps = {
    units: UnitSummary[];
    onDelete?: (unit: UnitSummary) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
};

/** Unit list table with translations and permission-aware actions. */
export function UnitTable({
    units,
    onDelete,
    canEdit = false,
    emptyAction,
}: UnitTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<UnitSummary>[] = [
        {
            id: 'name',
            header: t('units.table.name'),
            cell: (unit) => (
                <Link
                    className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    href={route('units.show', unit.id)}
                >
                    {unit.name}
                </Link>
            ),
        },
        {
            id: 'translations',
            header: t('units.table.translations'),
            cell: (unit) => (
                <div className="flex flex-wrap gap-2 text-sm">
                    {Object.entries(unit.name_translations).map(([code, name]) => (
                        <Badge key={code} tone="neutral">
                            {code.toUpperCase()}: {name}
                        </Badge>
                    ))}
                </div>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('units.table.actions')}</span>,
            className: 'text-end',
            cell: (unit) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('units.edit', unit.id)}
                                aria-label={t('units.table.edit', { name: unit.name })}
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
                            aria-label={t('units.table.delete', { name: unit.name })}
                            onClick={() => onDelete(unit)}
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
            rows={units}
            rowKey={(unit) => String(unit.id)}
            emptyTitle={t('units.empty.title')}
            emptyDescription={t('units.empty.description')}
            emptyAction={emptyAction}
        />
    );
}
