import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { StoreDetail } from '@/types/stores';

type StoreShowProps = {
    store: StoreDetail;
};

/** Read-only store detail: contact info, hours, location and translations. */
const StoresShow = Object.assign(
    function StoresShowContent({ store }: StoreShowProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();

        return (
            <>
                <Head title={t('stores.show.title')} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('stores.index')}
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('stores.actions.backToStores')}
                            </Link>
                            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                                {store.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">#{store.id}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={store.status ? 'success' : 'neutral'}>
                                {store.status
                                    ? t('stores.status.active')
                                    : t('stores.status.inactive')}
                            </Badge>
                            {can('edit_store') ? (
                                <Button asChild variant="outline">
                                    <Link href={route('stores.edit', store.id)}>
                                        {t('stores.show.edit')}
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </header>

                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('stores.show.summary')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <dl className="space-y-2">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('stores.show.name')}</dt>
                                        <dd>{store.name}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('stores.show.email')}</dt>
                                        <dd>{store.email}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">
                                            {t('stores.show.mobileNumber')}
                                        </dt>
                                        <dd>{store.mobile_number}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('stores.show.hours')}</dt>
                                        <dd>
                                            {store.open_time} – {store.close_time}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('stores.show.zipCode')}</dt>
                                        <dd>{store.zip_code}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('stores.show.city')}</dt>
                                        <dd>{String(store.city_id)}</dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('stores.show.location')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <dl className="space-y-2">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('stores.show.address')}</dt>
                                        <dd>{store.address}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('stores.show.latitude')}</dt>
                                        <dd>{store.latitude.toString()}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted">{t('stores.show.longitude')}</dt>
                                        <dd>{store.longitude.toString()}</dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>{t('stores.show.translations')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                {Object.entries(store.name_translations ?? {}).map(
                                    ([code, name]) => (
                                        <div key={code} className="flex justify-between gap-3">
                                            <span className="text-muted">{code.toUpperCase()}</span>
                                            <dd>{name}</dd>
                                        </div>
                                    ),
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default StoresShow;
