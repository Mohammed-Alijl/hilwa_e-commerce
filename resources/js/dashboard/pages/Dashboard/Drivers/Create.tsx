import { Head } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DriverForm } from '@/components/drivers/DriverForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { DriverFormProps } from '@/types/drivers';

/** Create page; the shared driver form owns every field and the mutation. */
const DriversCreate = Object.assign(
    function DriversCreateContent(props: DriverFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('drivers.create.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <h1 className="text-2xl font-semibold text-foreground">
                            {t('drivers.create.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {t('drivers.create.description')}
                        </p>
                    </header>
                    <DriverForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default DriversCreate;