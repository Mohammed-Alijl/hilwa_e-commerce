import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { DriverDetail } from '@/types/drivers';

type DriverShowProps = {
    driver: DriverDetail;
};

/** Read-only driver detail: contact info, status and address. */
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

                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('drivers.show.summary')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <dl className="space-y-2">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('drivers.show.name')}</dt>
                                        <dd>{driver.name}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('drivers.show.email')}</dt>
                                        <dd>{driver.email}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('drivers.show.mobileNumber')}
                                        </dt>
                                        <dd>{driver.mobile_number}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('drivers.show.address')}</dt>
                                        <dd>{driver.address}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('drivers.show.status')}</dt>
                                        <dd>
                                            {driver.status
                                                ? t('drivers.status.active')
                                                : t('drivers.status.inactive')}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('drivers.show.zone')}</dt>
                                        <dd>{String(driver.zone_id ?? '-')}</dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default DriversShow;
