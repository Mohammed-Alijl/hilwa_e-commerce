import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { TimeslotFilters } from '@/components/timeslots/TimeslotFilters';
import { TimeslotTable } from '@/components/timeslots/TimeslotTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { TimeslotRow, TimeslotsIndexProps } from '@/types/timeslots';

const TimeslotsIndex = Object.assign(
    function TimeslotsIndexContent({
        timeslots,
        days,
        filters,
    }: TimeslotsIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [toDelete, setToDelete] = useState<TimeslotRow | null>(null);
        const canCreate = can('add_timeslot');
        const canEdit = can('edit_timeslot');

        function confirmDelete(): void {
            if (!toDelete) return;
            router.delete(route('timeslots.destroy', toDelete.id), {
                preserveScroll: true,
                onFinish: () => setToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('timeslots.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('timeslots.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('timeslots.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('timeslots.create')}>
                                    {t('timeslots.index.create')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>
                    <TimeslotFilters filters={filters} days={days} />
                    <Card className="overflow-hidden">
                        {timeslots.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('timeslots.index.results', {
                                    from: number.format(timeslots.from ?? 0),
                                    to: number.format(timeslots.to ?? 0),
                                    total: number.format(timeslots.total),
                                })}
                            </div>
                        ) : null}
                        <TimeslotTable
                            timeslots={timeslots.data}
                            canEdit={canEdit}
                            onDelete={can('delete_timeslot') ? setToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('timeslots.create')}>
                                            {t('timeslots.index.create')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {timeslots.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={timeslots.links} />
                            </div>
                        ) : null}
                    </Card>
                    <ConfirmDialog
                        open={toDelete !== null}
                        title={t('timeslots.dialog.delete.title')}
                        description={t('timeslots.dialog.delete.description', {
                            name: toDelete?.day_name ?? '',
                        })}
                        confirmLabel={t('timeslots.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) setToDelete(null);
                        }}
                    />
                </div>
            </>
        );
    },
    { __scope: true },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default TimeslotsIndex;
