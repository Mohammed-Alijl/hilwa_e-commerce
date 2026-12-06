import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { TimeslotsShowProps } from '@/types/timeslots';

/** Timeslot details. */
const TimeslotsShow = Object.assign(
    function TimeslotsShowContent({ timeslot }: TimeslotsShowProps): ReactElement {
        const { t } = useTranslation();
        const rows = [
            [t('timeslots.show.day'), timeslot.day_name ?? '—'],
            [t('timeslots.show.startTime'), timeslot.start_time],
            [t('timeslots.show.endTime'), timeslot.end_time],
            [t('timeslots.show.totalOrder'), String(timeslot.total_order)],
            [t('timeslots.show.displayOrder'), String(timeslot.display_order)],
        ];

        return (
            <>
                <Head title={t('timeslots.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('timeslots.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">{timeslot.day_name ?? ''}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button asChild>
                                <Link href={route('timeslots.edit', timeslot.id)}>
                                    {t('timeslots.show.edit')}
                                </Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={route('timeslots.index')}>
                                    {t('timeslots.index.back')}
                                </Link>
                            </Button>
                        </div>
                    </header>
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('timeslots.show.details')}</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            {rows.map(([label, value]) => (
                                <div key={label}>
                                    <p className="text-xs font-medium uppercase tracking-wider text-muted">
                                        {label}
                                    </p>
                                    <p className="mt-1 text-sm text-foreground">{value}</p>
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

export default TimeslotsShow;
