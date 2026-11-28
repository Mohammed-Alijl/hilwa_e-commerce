import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UsersShowProps } from '@/types/users';

/** Renders the users show page. */
const UsersShow = Object.assign(
    function UsersShowContent(props: UsersShowProps) {
        const { t } = useTranslation();
        const user = props.user;

        return (
            <>
                <Head title={t('users.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('users.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('users.show.description')}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={route('users.edit', user.id)}
                                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('users.show.editUser')}
                            </a>
                            <a
                                href={route('users.index')}
                                className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('users.index.back')}
                            </a>
                        </div>
                    </header>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('users.show.name')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {user.name}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('users.show.email')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {user.email}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('users.show.mobileNumber')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {user.mobileNumber}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('users.show.type')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {user.type}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('users.show.role')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {user.role ?? '—'}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('users.show.status')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                <Badge tone={user.status ? 'success' : 'neutral'}>
                                    {user.status
                                        ? t('users.status.active')
                                        : t('users.status.inactive')}
                                </Badge>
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

export default UsersShow;
