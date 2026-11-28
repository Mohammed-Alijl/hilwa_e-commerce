import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RoleForm } from '@/components/roles/RoleForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { RolesFormProps } from '@/types/roles';

/** Renders the roles edit page. */
const RolesEdit = Object.assign(
    function RolesEditContent(props: RolesFormProps) {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('roles.form.edit.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('roles.form.edit.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('roles.form.edit.description', {
                                    name: props.role?.name ?? '',
                                })}
                            </p>
                        </div>
                        <a
                            href={route('roles.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('roles.index.back')}
                        </a>
                    </header>
                    <RoleForm
                        permissions={props.permissions}
                        role={props.role}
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

export default RolesEdit;
