import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { UserRow } from '@/types/users';

export type UserTableProps = {
    users: UserRow[];
    onView?: (user: UserRow) => void;
    onDelete?: (user: UserRow) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
};

/** User list table with contact info, role and permission-aware actions. */
export function UserTable({
    users,
    onView,
    onDelete,
    canEdit = false,
    emptyAction,
}: UserTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<UserRow>[] = [
        {
            id: 'image',
            header: <span className="sr-only">{t('users.table.image')}</span>,
            className: 'w-12',
            cell: (user) => (
                <img src={user.image_url} alt="" className="h-9 w-9 rounded-lg object-cover" />
            ),
        },
        {
            id: 'name',
            header: t('users.table.name'),
            cell: (user) =>
                onView ? (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => onView(user)}
                    >
                        {user.name}
                    </button>
                ) : (
                    <span className="font-medium text-foreground">{user.name}</span>
                ),
        },
        { id: 'email', header: t('users.table.email'), cell: (user) => user.email },
        {
            id: 'mobile_number',
            header: t('users.table.mobileNumber'),
            cell: (user) => user.mobile_number,
        },
        {
            id: 'role',
            header: t('users.table.role'),
            cell: (user) => user.role ?? '—',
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
            emptyAction={emptyAction}
        />
    );
}
