import { Head, router, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { UserTable } from '@/components/users/UserTable';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UsersIndexProps } from '@/types/users';

/** Renders the users index page with delete confirmation. */
const UsersIndex = Object.assign(
    function UsersIndexContent(props: UsersIndexProps) {
        const { t } = useTranslation();
        const deleteForm = useForm<{ userId: number | null }>({
            userId: null,
        });

        function handleDelete(user: { id: number; name: string }): void {
            deleteForm.setData('userId', user.id);
        }

        function confirmDelete(): void {
            router.delete(
                route('users.destroy', deleteForm.data.userId ?? 0),
                { preserveState: true, onSuccess: () => deleteForm.reset() }
            );
        }

        return (
            <>
                <Head title={t('users.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('users.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('users.index.description')}
                            </p>
                        </div>
                        <a
                            href={route('users.create')}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('users.index.createUser')}
                        </a>
                    </header>
                    <UserTable
                        users={props.users}
                        onDelete={handleDelete}
                        canEdit
                    />
                    <ConfirmDialog
                        open={deleteForm.data.userId !== null}
                        onOpenChange={(open) => {
                            if (!open) deleteForm.reset();
                        }}
                        onConfirm={confirmDelete}
                        title={t('users.dialog.delete.title')}
                        description={t('users.dialog.delete.description')}
                        confirmLabel={t('users.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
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
