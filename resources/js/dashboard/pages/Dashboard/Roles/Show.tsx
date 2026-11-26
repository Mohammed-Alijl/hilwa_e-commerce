import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { RolesShowProps } from '@/types/roles';

/** Renders the roles show page. */
const RolesShow = Object.assign(
    function RolesShowContent(props: RolesShowProps) {
        const { t } = useTranslation();
        const role = props.role;

        return (
            <>
                <Head title={t('roles.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('roles.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('roles.show.description')}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={route('roles.edit', role.id)}
                                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('roles.show.editRole')}
                            </a>
                            <a
                                href={route('roles.index')}
                                className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('roles.index.back')}
                            </a>
                        </div>
                    </header>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('roles.show.name')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {role.name}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('roles.show.permissions')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground break-words">
                                {role.permissions.join(', ')}
                            </p>
                        </div>
                    </div>
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default RolesShow;
