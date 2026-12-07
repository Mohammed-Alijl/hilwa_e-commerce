import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SettingForm } from '@/components/settings/SettingForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { SettingsFormProps } from '@/types/settings';

/** Renders the settings edit page. */
const SettingsEdit = Object.assign(
    function SettingsEditContent(props: SettingsFormProps) {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('settings.form.edit.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('settings.form.edit.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('settings.form.edit.description', {
                                    name: props.setting?.display_name ?? '',
                                })}
                            </p>
                        </div>
                        <a
                            href={route('settings.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('settings.index.back')}
                        </a>
                    </header>
                    <SettingForm types={props.types} setting={props.setting} />
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default SettingsEdit;
