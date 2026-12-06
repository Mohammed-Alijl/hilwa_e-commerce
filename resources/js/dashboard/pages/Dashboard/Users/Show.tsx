import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UsersShowProps } from '@/types/users';

/** User details page. */
const UsersShow = Object.assign(
    function UsersShowContent({ user, userRole }: UsersShowProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();

        return (
            <>
                <Head title={t('users.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('users.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">{t('users.show.description')}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            {can('edit_user') ? (
                                <Button asChild>
                                    <Link href={route('users.edit', user.id)}>
                                        {t('users.show.editUser')}
                                    </Link>
                                </Button>
                            ) : null}
                            <Link
                                href={route('users.index')}
                                className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('users.index.back')}
                            </Link>
                        </div>
                    </header>
                    <Card>
                        <CardContent className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                    {t('users.show.name')}
                                </p>
                                <p className="mt-2 text-sm font-medium text-foreground">
                                    {user.name}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                    {t('users.show.email')}
                                </p>
                                <p className="mt-2 text-sm font-medium text-foreground">
                                    {user.email}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                    {t('users.show.mobileNumber')}
                                </p>
                                <p className="mt-2 text-sm font-medium text-foreground">
                                    {user.mobile_number}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                    {t('users.show.role')}
                                </p>
                                <p className="mt-2 text-sm font-medium text-foreground">
                                    {userRole[0] ?? user.role ?? '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                    {t('users.form.details.code')}
                                </p>
                                <p className="mt-2 text-sm font-medium text-foreground">
                                    {user.code || '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                    {t('users.form.details.address')}
                                </p>
                                <p className="mt-2 text-sm font-medium text-foreground">
                                    {user.address || '—'}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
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
