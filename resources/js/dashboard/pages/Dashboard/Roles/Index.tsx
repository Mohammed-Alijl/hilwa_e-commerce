import { Head, router, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { RoleTable } from '@/components/roles/RoleTable';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { RolesIndexProps } from '@/types/roles';

/** Renders the roles index page with delete confirmation. */
const RolesIndex = Object.assign(
    function RolesIndexContent(props: RolesIndexProps) {
        const { t } = useTranslation();
        const deleteForm = useForm<{ roleId: number | null }>({
            roleId: null,
        });

        function handleDelete(role: { id: number; name: string }): void {
            deleteForm.setData('roleId', role.id);
        }

        function confirmDelete(): void {
            router.delete(
                route('roles.destroy', deleteForm.data.roleId ?? 0),
                { preserveState: true, onSuccess: () => deleteForm.reset() }
            );
        }

        return (
            <>
                <Head title={t('roles.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('roles.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('roles.index.description')}
                            </p>
                        </div>
                        <a
                            href={route('roles.create')}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('roles.index.createRole')}
                        </a>
                    </header>
                    <RoleTable roles={props.roles} onDelete={handleDelete} canEdit />
                    <ConfirmDialog
                        open={deleteForm.data.roleId !== null}
                        onOpenChange={(open) => {
                            if (!open) deleteForm.reset();
                        }}
                        onConfirm={confirmDelete}
                        title={t('roles.dialog.delete.title')}
                        description={t('roles.dialog.delete.description')}
                        confirmLabel={t('roles.dialog.delete.confirm')}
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

export default RolesIndex;
