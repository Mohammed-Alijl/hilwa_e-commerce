import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ZoneForm } from '@/components/zones/ZoneForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ZonesFormProps } from '@/types/zones';

/** Renders the zones edit page. */
const ZonesEdit = Object.assign(
    function ZonesEditContent(props: ZonesFormProps) {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('zones.form.edit.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('zones.form.edit.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('zones.form.edit.description', {
                                    name: props.zone?.name ?? '',
                                })}
                            </p>
                        </div>
                        <a
                            href={route('zones.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('zones.index.back')}
                        </a>
                    </header>
                    <ZoneForm
                        stores={props.stores}
                        states={props.states}
                        zone={props.zone}
                    />
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default ZonesEdit;
