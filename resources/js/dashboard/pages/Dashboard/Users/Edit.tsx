import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { UserForm } from '@/components/users/UserForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UsersFormProps } from '@/types/users';

/** Renders the users edit page. */
const UsersEdit = Object.assign(
    function UsersEditContent(props: UsersFormProps) {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('users.form.edit.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('users.form.edit.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('users.form.edit.description', {
                                    name: props.user?.name ?? '',
                                })}
                            </p>
                        </div>
                        <a
                            href={route('users.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('users.index.back')}
                        </a>
                    </header>
                    <UserForm
                        roles={props.roles}
                        states={props.states}
                        user={props.user}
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

export default UsersEdit;
