import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { TimeslotForm } from '@/components/timeslots/TimeslotForm';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { TimeslotsFormProps } from '@/types/timeslots';

const TimeslotsEdit = Object.assign(
    function TimeslotsEditContent(props: TimeslotsFormProps): ReactElement {
        const { t } = useTranslation();
        return (
            <>
                <Head title={t('timeslots.form.edit.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('timeslots.form.edit.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('timeslots.form.edit.description')}
                            </p>
                        </div>
                        <Link
                            href={route('timeslots.index')}
                            className="text-sm text-primary underline-offset-4 hover:underline"
                        >
                            {t('timeslots.index.back')}
                        </Link>
                    </header>
                    <TimeslotForm days={props.days} timeslot={props.timeslot} />
                </div>
            </>
        );
    },
    { __scope: true },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default TimeslotsEdit;
