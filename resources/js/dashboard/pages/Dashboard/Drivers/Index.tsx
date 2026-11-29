import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DriverTable } from '@/components/drivers/DriverTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { DriverSummary } from '@/types/drivers';

type DriversIndexProps = {
    drivers: DriverSummary[];
};

/** Driver catalog list with permission-gated create, edit and delete actions. */
const DriversIndex = Object.assign(
    function DriversIndexContent({ drivers }: DriversIndexProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();
        const [driverToDelete, setDriverToDelete] = useState<DriverSummary | null>(null);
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
                    <Card className="overflow-hidden">
                        <CardContent className="p-0">
                            <DriverTable
                                drivers={drivers}
                                canEdit={canEdit}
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
                        </CardContent>
                    </Card>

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
