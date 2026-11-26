import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { SettingsShowProps } from '@/types/settings';

/** Renders the settings show page. */
const SettingsShow = Object.assign(
    function SettingsShowContent(props: SettingsShowProps) {
        const { t } = useTranslation();
        const setting = props.setting;

        return (
            <>
                <Head title={t('settings.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('settings.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('settings.show.description')}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={route('settings.edit', setting.id)}
                                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('settings.show.editSetting')}
                            </a>
                            <a
                                href={route('settings.index')}
                                className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('settings.index.back')}
                            </a>
                        </div>
                    </header>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('settings.show.displayName')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {setting.displayName}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('settings.show.key')}
                            </p>
                            <p className="mt-2 text-lg font-mono text-foreground">
                                {setting.key}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('settings.show.type')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                <Badge tone="neutral">{setting.type}</Badge>
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('settings.show.value')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground break-words">
                                {setting.value ?? '—'}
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

export default SettingsShow;
