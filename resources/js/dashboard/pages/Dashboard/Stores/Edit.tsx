import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StoreForm } from '@/components/stores/StoreForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { StoreFormProps } from '@/types/stores';

/** Edit page; the shared store form is seeded from the server detail props. */
const StoresEdit = Object.assign(
    function StoresEditContent(props: StoreFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('stores.edit.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <Link
                            href={route('stores.show', props.store?.id)}
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('stores.actions.backToStore')}
                        </Link>
                        <h1 className="mt-2 text-2xl font-semibold text-foreground">
                            {t('stores.edit.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {props.store?.name ?? t('stores.edit.missing')}
                        </p>
                    </header>
                    <StoreForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default StoresEdit;
