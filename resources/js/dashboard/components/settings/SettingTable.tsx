import { Link } from '@inertiajs/react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { SettingRow } from '@/types/settings';

export type SettingTableProps = {
    settings: SettingRow[];
    onView?: (setting: SettingRow) => void;
    onDelete?: (setting: SettingRow) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
};

/** Settings list. */
export function SettingTable({
    settings,
    onView,
    onDelete,
    canEdit = false,
    emptyAction,
}: SettingTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<SettingRow>[] = [
        {
            id: 'display_name',
            header: t('settings.table.displayName'),
            cell: (setting) =>
                onView ? (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => onView(setting)}
                    >
                        {setting.display_name}
                    </button>
                ) : (
                    <Link
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={route('settings.show', setting.id)}
                    >
                        {setting.display_name}
                    </Link>
                ),
        },
        { id: 'key', header: t('settings.table.key'), cell: (setting) => setting.key },
        {
            id: 'type',
            header: t('settings.table.type'),
            cell: (setting) => <Badge tone="neutral">{setting.type}</Badge>,
        },
        { id: 'value', header: t('settings.table.value'), cell: (setting) => setting.value ?? '—' },
        {
            id: 'actions',
            header: <span className="sr-only">{t('settings.table.actions')}</span>,
            className: 'text-end',
            cell: (setting) => (
                <div className="flex items-center justify-end gap-1">
                    {onView ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={t('settings.table.view', { name: setting.display_name })}
                            onClick={() => onView(setting)}
                        >
                            <Eye className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('settings.edit', setting.id)}
                                aria-label={t('settings.table.edit', {
                                    name: setting.display_name,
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
                            onClick={() => onDelete(setting)}
                            aria-label={t('settings.table.delete', { name: setting.display_name })}
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable<SettingRow>
            columns={columns}
            rows={settings}
            rowKey={(setting) => String(setting.id)}
            emptyTitle={t('settings.empty')}
            emptyAction={emptyAction}
        />
    );
}
