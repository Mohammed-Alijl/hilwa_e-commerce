import { Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { formatDate, formatMobile } from '@/lib/format';
import type { CustomerDetail } from '@/types/customers';

export type CustomerOverviewProps = {
    customer: CustomerDetail;
};

function Detail({ label, value }: { label: string; value: string }): ReactElement {
    return (
        <div className="space-y-0.5">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="break-words text-sm text-foreground">{value || '—'}</dd>
        </div>
    );
}

/** Read-only customer detail shared by the show page and the view modal. */
export function CustomerOverview({ customer }: CustomerOverviewProps): ReactElement {
    const { t, i18n } = useTranslation();
    const { can } = usePermissions();

    return (
        <div className="space-y-5">
            <Card>
                <CardHeader>
                    <CardTitle>{t('customers.show.contact')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <dl className="grid gap-4 sm:grid-cols-2">
                        <Detail label={t('customers.show.email')} value={customer.email} />
                        <Detail
                            label={t('customers.show.mobileNumber')}
                            value={formatMobile(customer.mobile_number)}
                        />
                        <Detail
                            label={t('customers.show.customerSince')}
                            value={formatDate(customer.created_at, i18n.language)}
                        />
                        <Detail
                            label={t('customers.show.status')}
                            value={
                                customer.status
                                    ? t('customers.status.active')
                                    : t('customers.status.inactive')
                            }
                        />
                    </dl>
                </CardContent>
            </Card>

            <section className="space-y-3" aria-labelledby="customer-overview-addresses">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                        <h2
                            id="customer-overview-addresses"
                            className="text-base font-semibold text-foreground"
                        >
                            {t('customers.show.addresses')}
                        </h2>
                        <p className="text-sm text-muted">
                            {t('customers.show.addressCount', {
                                count: customer.addresses.length,
                            })}
                        </p>
                    </div>
                </div>

                {customer.addresses.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-start gap-3 p-5">
                            <p className="text-sm text-muted">{t('customers.show.noAddresses')}</p>
                            {can('edit_customer') ? (
                                <Button asChild variant="outline" size="sm">
                                    <Link href={route('customers.edit', customer.id)}>
                                        {t('customers.show.addAddress')}
                                    </Link>
                                </Button>
                            ) : null}
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {customer.addresses.map((address) => (
                            <Card key={address.id}>
                                <CardHeader className="flex-row items-start justify-between gap-3">
                                    <CardTitle className="text-sm">
                                        {t(
                                            `customers.address.types.${address.address_type_name.toLowerCase()}`,
                                            {
                                                defaultValue: t('customers.show.address'),
                                            },
                                        )}
                                    </CardTitle>
                                    <div className="flex flex-wrap justify-end gap-1">
                                        {address.is_default ? (
                                            <Badge tone="info">
                                                {t('customers.show.defaultAddress')}
                                            </Badge>
                                        ) : null}
                                        <Badge tone={address.status ? 'success' : 'neutral'}>
                                            {address.status
                                                ? t('customers.status.active')
                                                : t('customers.status.inactive')}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="space-y-1 text-sm">
                                        <p className="font-medium text-foreground">
                                            {address.address_one || '—'}
                                        </p>
                                        {address.address_two ? (
                                            <p className="text-muted">{address.address_two}</p>
                                        ) : null}
                                    </div>
                                    <dl className="grid gap-3 sm:grid-cols-2">
                                        <Detail
                                            label={t('customers.show.district')}
                                            value={address.district}
                                        />
                                        <Detail
                                            label={t('customers.show.street')}
                                            value={address.street}
                                        />
                                        <Detail
                                            label={t('customers.show.city')}
                                            value={[address.city_name, address.state_name]
                                                .filter(Boolean)
                                                .join(', ')}
                                        />
                                        <Detail
                                            label={t('customers.show.postalCode')}
                                            value={address.postal_code}
                                        />
                                        <Detail
                                            label={t('customers.show.useFor')}
                                            value={t(
                                                `customers.address.useFor.${address.use_for}`,
                                                { defaultValue: address.use_for },
                                            )}
                                        />
                                        <Detail
                                            label={t('customers.show.coordinates')}
                                            value={`${address.latitude}, ${address.longitude}`}
                                        />
                                    </dl>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
