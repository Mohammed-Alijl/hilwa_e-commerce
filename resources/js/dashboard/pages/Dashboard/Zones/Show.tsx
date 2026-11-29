import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ZonesShowProps } from '@/types/zones';

/** Renders the zones show page. */
const ZonesShow = Object.assign(
    function ZonesShowContent(props: ZonesShowProps) {
        const { t } = useTranslation();
        const zone = props.zone;

        return (
            <>
                <Head title={t('zones.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('zones.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">{t('zones.show.description')}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={route('zones.edit', zone.id)}
                                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('zones.show.editZone')}
                            </a>
                            <a
                                href={route('zones.index')}
                                className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('zones.index.back')}
                            </a>
                        </div>
                    </header>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('zones.show.name')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {zone.name}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('zones.show.city')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {zone.city_name}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('zones.show.store')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {zone.store_name}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('zones.show.status')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {zone.status
                                    ? t('zones.status.active')
                                    : t('zones.status.inactive')}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('zones.show.postalCodes')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground break-words">
                                {zone.postal_codes}
                            </p>
                        </div>
                    </div>
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default ZonesShow;
