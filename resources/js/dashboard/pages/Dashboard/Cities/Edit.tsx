import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CityForm } from '@/components/cities/CityForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CitiesFormProps } from '@/types/cities';

/** Renders the cities edit page. */
const CitiesEdit = Object.assign(
    function CitiesEditContent(props: CitiesFormProps) {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('cities.form.edit.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('cities.form.edit.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('cities.form.edit.description', {
                                    name: props.city?.name ?? '',
                                })}
                            </p>
                        </div>
                        <a
                            href={route('cities.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('cities.index.back')}
                        </a>
                    </header>
                    <CityForm
                        states={props.states}
                        city={props.city}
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

export default CitiesEdit;
