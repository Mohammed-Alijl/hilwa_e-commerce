import { Head } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StoreForm } from '@/components/stores/StoreForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { StoreFormProps } from '@/types/stores';

/** Create page; the shared store form owns every field and the mutation. */
const StoresCreate = Object.assign(
    function StoresCreateContent(props: StoreFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('stores.create.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <h1 className="text-2xl font-semibold text-foreground">
                            {t('stores.create.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {t('stores.create.description')}
                        </p>
                    </header>
                    <StoreForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default StoresCreate;