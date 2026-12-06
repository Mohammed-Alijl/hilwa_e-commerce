import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { CityRow } from '@/types/cities';

export type CityTableProps = {
    cities: CityRow[];
    onDelete?: (city: CityRow) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
};

/** City list table with name, state and permission-aware actions. */
export function CityTable({
    cities,
    onDelete,
    canEdit = false,
    emptyAction,
}: CityTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<CityRow>[] = [
        {
            id: 'name',
            header: t('cities.table.name'),
            cell: (city) => (
                <Link
                    className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    href={route('cities.show', city.id)}
                >
                    {city.name}
                </Link>
            ),
        },
        { id: 'state', header: t('cities.table.state'), cell: (city) => city.state_name || '—' },
        {
            id: 'actions',
            header: <span className="sr-only">{t('cities.table.actions')}</span>,
            className: 'text-end',
            cell: (city) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('cities.edit', city.id)}
                                aria-label={t('cities.table.edit', { name: city.name })}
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
                            onClick={() => onDelete(city)}
                            aria-label={t('cities.table.delete', { name: city.name })}
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable<CityRow>
            columns={columns}
            rows={cities}
            rowKey={(city) => String(city.id)}
            emptyTitle={t('cities.empty')}
            emptyAction={emptyAction}
        />
    );
}
