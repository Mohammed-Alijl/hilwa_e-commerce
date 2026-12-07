import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { SettingsShowProps } from '@/types/settings';

const SettingsShow = Object.assign(
    function SettingsShowContent({ setting }: SettingsShowProps): ReactElement {
        const { t } = useTranslation();
        const rows = [
            [t('settings.show.displayName'), setting.display_name],
            [t('settings.show.namespace'), setting.namespace],
            [t('settings.show.key'), setting.key],
            [t('settings.show.type'), setting.type],
            [t('settings.show.value'), setting.value ?? '—'],
        ];
        return (
            <>
                <Head title={t('settings.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {setting.display_name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">{setting.key}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button asChild>
                                <Link href={route('settings.edit', setting.id)}>
                                    {t('settings.show.editSetting')}
                                </Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={route('settings.index')}>
                                    {t('settings.index.back')}
                                </Link>
                            </Button>
                        </div>
                    </header>
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('settings.show.title')}</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            {rows.map(([label, value]) => (
                                <div key={label}>
                                    <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                        {label}
                                    </p>
                                    <p className="mt-1 text-sm text-foreground">
                                        {label === t('settings.show.type') ? (
                                            <Badge tone="neutral">{value}</Badge>
                                        ) : (
                                            value
                                        )}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </>
        );
    },
    { __scope: true },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default SettingsShow;
