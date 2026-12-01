import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMobile } from '@/lib/format';
import type { DriverDetail } from '@/types/drivers';

export type DriverOverviewProps = {
    driver: DriverDetail;
};

function Detail({ label, value }: { label: string; value: string }): ReactElement {
    return (
        <div className="space-y-0.5">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="break-words text-sm text-foreground">{value || '—'}</dd>
        </div>
    );
}

/** Read-only driver detail shared by the show page and the view modal. */
export function DriverOverview({ driver }: DriverOverviewProps): ReactElement {
    const { t } = useTranslation();

    return (
        <div className="space-y-5">
            <Card>
                <CardHeader>
                    <CardTitle>{t('drivers.show.contact')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <dl className="grid gap-4 sm:grid-cols-2">
                        <Detail label={t('drivers.show.name')} value={driver.name} />
                        <Detail label={t('drivers.show.email')} value={driver.email} />
                        <Detail
                            label={t('drivers.show.mobileNumber')}
                            value={formatMobile(driver.mobile_number)}
                        />
                        <Detail label={t('drivers.show.address')} value={driver.address} />
                        <Detail
                            label={t('drivers.show.status')}
                            value={
                                driver.status
                                    ? t('drivers.status.active')
                                    : t('drivers.status.inactive')
                            }
                        />
                    </dl>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('drivers.show.location')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <dl className="grid gap-4 sm:grid-cols-2">
                        <Detail label={t('drivers.show.state')} value={driver.state_name} />
                        <Detail label={t('drivers.show.city')} value={driver.city_name} />
                        <Detail label={t('drivers.show.zone')} value={driver.zone_name} />
                    </dl>
                </CardContent>
            </Card>
        </div>
    );
}