import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DriverForm } from '@/components/drivers/DriverForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { DriverFormProps } from '@/types/drivers';

/** Edit page; the shared driver form is seeded from the server detail props. */
const DriversEdit = Object.assign(
    function DriversEditContent(props: DriverFormProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('drivers.edit.title')} />
                <div className="mx-auto max-w-2xl space-y-6">
                    <header>
                        <Link
                            href={route('drivers.show', props.driver?.id)}
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('drivers.actions.backToDriver')}
                        </Link>
                        <h1 className="mt-2 text-2xl font-semibold text-foreground">
                            {t('drivers.edit.title')}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {props.driver?.name ?? t('drivers.edit.missing')}
                        </p>
                    </header>
                    <DriverForm {...props} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default DriversEdit;
