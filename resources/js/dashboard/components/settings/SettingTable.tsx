import { Link } from '@inertiajs/react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { SettingRow } from '@/types/settings';

export type SettingTableProps = {
    settings: SettingRow[];
    onDelete?: (setting: SettingRow) => void;
    canEdit?: boolean;
};

/** Setting list table with name, key, type, value and actions. */
export function SettingTable({
    settings,
    onDelete,
    canEdit = false,
}: SettingTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<SettingRow>[] = [
        {
            id: 'displayName',
            header: t('settings.table.displayName'),
            cell: (setting) => setting.displayName,
        },
        {
            id: 'key',
            header: t('settings.table.key'),
            cell: (setting) => setting.key,
        },
        {
            id: 'type',
            header: t('settings.table.type'),
            cell: (setting) => <Badge tone="neutral">{setting.type}</Badge>,
        },
        {
            id: 'value',
            header: t('settings.table.value'),
            cell: (setting) => setting.value ?? '—',
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('settings.table.actions')}</span>,
            className: 'text-end',
            cell: (setting) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('settings.edit', setting.id)}
                                aria-label={t('settings.table.edit', { name: setting.displayName })}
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
                            onClick={() => onDelete(setting)}
                            aria-label={t('settings.table.delete', { name: setting.displayName })}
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
            emptyAction={
                <Link
                    href={route('settings.create')}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {t('settings.index.createSetting')}
                </Link>
            }
        />
    );
}
