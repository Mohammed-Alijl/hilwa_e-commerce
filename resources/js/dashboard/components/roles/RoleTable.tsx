import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { RoleRow } from '@/types/roles';

export type RoleTableProps = {
    roles: RoleRow[];
    onDelete?: (role: RoleRow) => void;
    canEdit?: boolean;
};

/** Role list table with name, permissions and permission-aware actions. */
export function RoleTable({ roles, onDelete, canEdit = false }: RoleTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<RoleRow>[] = [
        {
            id: 'name',
            header: t('roles.table.name'),
            cell: (role) => role.name,
        },
        {
            id: 'permissions',
            header: t('roles.table.permissions'),
            cell: (role) => role.permissions.join(', '),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('roles.table.actions')}</span>,
            className: 'text-end',
            cell: (role) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('roles.edit', role.id)}
                                aria-label={t('roles.table.edit', { name: role.name })}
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
                            onClick={() => onDelete(role)}
                            aria-label={t('roles.table.delete', { name: role.name })}
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable<RoleRow>
            columns={columns}
            rows={roles}
            rowKey={(role) => String(role.id)}
            emptyTitle={t('roles.empty')}
            emptyAction={
                <Link
                    href={route('roles.create')}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {t('roles.index.createRole')}
                </Link>
            }
        />
    );
}
