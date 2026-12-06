import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { UserFilters } from '@/components/users/UserFilters';
import { UserShowModal } from '@/components/users/UserShowModal';
import { UserTable } from '@/components/users/UserTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UserRow, UsersIndexProps } from '@/types/users';

/** User list with server-owned search, pagination and permission-gated actions. */
const UsersIndex = Object.assign(
    function UsersIndexContent({ users, filters }: UsersIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [userToDelete, setUserToDelete] = useState<UserRow | null>(null);
        const [userToShow, setUserToShow] = useState<UserRow | null>(null);
        const canCreate = can('add_user');
        const canEdit = can('edit_user');

        function confirmDelete(): void {
            if (!userToDelete) {
                return;
            }

            router.delete(route('users.destroy', userToDelete.id), {
                preserveScroll: true,
                onFinish: () => setUserToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('users.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('users.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('users.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('users.create')}>
                                    {t('users.index.createUser')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <UserFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {users.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('users.index.results', {
                                    from: number.format(users.from ?? 0),
                                    to: number.format(users.to ?? 0),
                                    total: number.format(users.total),
                                })}
                            </div>
                        ) : null}
                        <UserTable
                            users={users.data}
                            canEdit={canEdit}
                            onView={setUserToShow}
                            onDelete={can('delete_user') ? setUserToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('users.create')}>
                                            {t('users.index.createUser')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {users.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={users.links} />
                            </div>
                        ) : null}
                    </Card>

                    <UserShowModal user={userToShow} onClose={() => setUserToShow(null)} />

                    <ConfirmDialog
                        open={userToDelete !== null}
                        title={t('users.dialog.delete.title')}
                        description={t('users.dialog.delete.description', {
                            name: userToDelete?.name ?? '',
                        })}
                        confirmLabel={t('users.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setUserToDelete(null);
                            }
                        }}
                    />
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default UsersIndex;
