import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DriverFilters } from '@/components/drivers/DriverFilters';
import { DriverShowModal } from '@/components/drivers/DriverShowModal';
import { DriverTable } from '@/components/drivers/DriverTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { DriverDetail, DriversIndexProps } from '@/types/drivers';

/** Driver catalog list with server-owned search, pagination and permission-gated actions. */
const DriversIndex = Object.assign(
    function DriversIndexContent({ drivers, filters }: DriversIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [driverToDelete, setDriverToDelete] = useState<DriverDetail | null>(null);
        const [driverToShow, setDriverToShow] = useState<DriverDetail | null>(null);
        const canCreate = can('add_driver');
        const canEdit = can('edit_driver');

        function confirmDelete(): void {
            if (!driverToDelete) {
                return;
            }

            router.delete(route('drivers.destroy', driverToDelete.id), {
                preserveScroll: true,
                onFinish: () => setDriverToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('drivers.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('drivers.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('drivers.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('drivers.create')}>
                                    {t('drivers.index.create')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <DriverFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {drivers.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('drivers.index.results', {
                                    from: number.format(drivers.from ?? 0),
                                    to: number.format(drivers.to ?? 0),
                                    total: number.format(drivers.total),
                                })}
                            </div>
                        ) : null}
                        <DriverTable
                            drivers={drivers.data}
                            canEdit={canEdit}
                            onView={setDriverToShow}
                            onDelete={can('delete_driver') ? setDriverToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('drivers.create')}>
                                            {t('drivers.index.create')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {drivers.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={drivers.links} />
                            </div>
                        ) : null}
                    </Card>

                    <DriverShowModal
                        driver={driverToShow}
                        onClose={() => setDriverToShow(null)}
                    />

                    <ConfirmDialog
                        open={driverToDelete !== null}
                        title={t('drivers.index.delete.title')}
                        description={t('drivers.index.delete.description', {
                            name: driverToDelete?.name ?? '',
                        })}
                        confirmLabel={t('drivers.actions.delete')}
                        cancelLabel={t('drivers.actions.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setDriverToDelete(null);
                            }
                        }}
                    />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default DriversIndex;