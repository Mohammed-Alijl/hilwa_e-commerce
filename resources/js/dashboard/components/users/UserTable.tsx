import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { UserRow } from '@/types/users';

export type UserTableProps = {
    users: UserRow[];
    onDelete?: (user: UserRow) => void;
    canEdit?: boolean;
};

/** User list table with contact info, status and permission-aware actions. */
export function UserTable({ users, onDelete, canEdit = false }: UserTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<UserRow>[] = [
        {
            id: 'image',
            header: <span className="sr-only">{t('users.table.image')}</span>,
            className: 'w-12',
            cell: (user) =>
                user.image ? (
                    <img src={user.image} alt="" className="h-9 w-9 rounded-lg object-cover" />
                ) : (
                    <span
                        className="block h-9 w-9 rounded-lg bg-surface-muted"
                        aria-hidden="true"
                    />
                ),
        },
        {
            id: 'name',
            header: t('users.table.name'),
            cell: (user) => (
                <Link
                    className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    href={route('users.show', user.id)}
                >
                    {user.name}
                </Link>
            ),
        },
        { id: 'email', header: t('users.table.email'), cell: (user) => user.email },
        {
            id: 'mobileNumber',
            header: t('users.table.mobileNumber'),
            cell: (user) => user.mobileNumber,
        },
        {
            id: 'type',
            header: t('users.table.type'),
            cell: (user) => user.type,
        },
        {
            id: 'role',
            header: t('users.table.role'),
            cell: (user) => user.role ?? '—',
        },
        {
            id: 'status',
            header: t('users.table.status'),
            cell: (user) => (
                <Badge tone={user.status ? 'success' : 'neutral'}>
                    {user.status ? t('users.status.active') : t('users.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('users.table.actions')}</span>,
            className: 'text-end',
            cell: (user) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('users.edit', user.id)}
                                aria-label={t('users.table.edit', { name: user.name })}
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
                            onClick={() => onDelete(user)}
                            aria-label={t('users.table.delete', { name: user.name })}
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable<UserRow>
            columns={columns}
            rows={users}
            rowKey={(user) => String(user.id)}
            emptyTitle={t('users.empty')}
            emptyAction={
                <Link
                    href={route('users.create')}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {t('users.index.createUser')}
                </Link>
            }
        />
    );
}
