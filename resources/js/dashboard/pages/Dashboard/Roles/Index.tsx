import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RoleFilters } from '@/components/roles/RoleFilters';
import { RoleTable } from '@/components/roles/RoleTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { RoleRow, RolesIndexProps } from '@/types/roles';

/** Role list with server-owned search, pagination and permission-gated actions. */
const RolesIndex = Object.assign(
    function RolesIndexContent({ roles, filters }: RolesIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [roleToDelete, setRoleToDelete] = useState<RoleRow | null>(null);
        const canCreate = can('add_role');
        const canEdit = can('edit_role');

        function confirmDelete(): void {
            if (!roleToDelete) {
                return;
            }

            router.delete(route('roles.destroy', roleToDelete.id), {
                preserveScroll: true,
                onFinish: () => setRoleToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('roles.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('roles.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('roles.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('roles.create')}>
                                    {t('roles.index.createRole')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <RoleFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {roles.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('roles.index.results', {
                                    from: number.format(roles.from ?? 0),
                                    to: number.format(roles.to ?? 0),
                                    total: number.format(roles.total),
                                })}
                            </div>
                        ) : null}
                        <RoleTable
                            roles={roles.data}
                            canEdit={canEdit}
                            onDelete={can('delete_role') ? setRoleToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('roles.create')}>
                                            {t('roles.index.createRole')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {roles.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={roles.links} />
                            </div>
                        ) : null}
                    </Card>

                    <ConfirmDialog
                        open={roleToDelete !== null}
                        title={t('roles.dialog.delete.title')}
                        description={t('roles.dialog.delete.description', {
                            name: roleToDelete?.name ?? '',
                        })}
                        confirmLabel={t('roles.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setRoleToDelete(null);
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

export default RolesIndex;
