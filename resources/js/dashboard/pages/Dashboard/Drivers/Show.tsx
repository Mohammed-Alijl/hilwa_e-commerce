import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DriverOverview } from '@/components/drivers/DriverOverview';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { DriverDetail } from '@/types/drivers';

type DriverShowProps = {
    driver: DriverDetail;
};

/** Read-only driver detail: contact info, status and location. */
const DriversShow = Object.assign(
    function DriversShowContent({ driver }: DriverShowProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();

        return (
            <>
                <Head title={t('drivers.show.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('drivers.index')}
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('drivers.actions.backToDrivers')}
                            </Link>
                            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                                {driver.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">#{driver.id}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={driver.status ? 'success' : 'neutral'}>
                                {driver.status
                                    ? t('drivers.status.active')
                                    : t('drivers.status.inactive')}
                            </Badge>
                            {can('edit_driver') ? (
                                <Button asChild variant="outline">
                                    <Link href={route('drivers.edit', driver.id)}>
                                        {t('drivers.show.edit')}
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </header>

                    <DriverOverview driver={driver} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default DriversShow;