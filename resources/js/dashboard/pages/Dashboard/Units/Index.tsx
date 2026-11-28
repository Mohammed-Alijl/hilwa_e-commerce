import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { UnitTable } from '@/components/units/UnitTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UnitSummary } from '@/types/units';

type UnitsIndexProps = {
    units: UnitSummary[];
};

/** Unit catalog list with permission-gated create, edit and delete actions. */
const UnitsIndex = Object.assign(
    function UnitsIndexContent({ units }: UnitsIndexProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();
        const [unitToDelete, setUnitToDelete] = useState<UnitSummary | null>(null);
        const canCreate = can('add_unit');
        const canEdit = can('edit_unit');

        function confirmDelete(): void {
            if (!unitToDelete) {
                return;
            }

            router.delete(route('units.destroy', unitToDelete.id), {
                preserveScroll: true,
                onFinish: () => setUnitToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('units.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('units.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('units.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('units.create')}>
                                    {t('units.index.create')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>
                    <Card className="overflow-hidden">
                        <CardContent className="p-0">
                            <UnitTable
                                units={units}
                                canEdit={canEdit}
                                onDelete={can('delete_unit') ? setUnitToDelete : undefined}
                                emptyAction={
                                    canCreate ? (
                                        <Button asChild size="sm">
                                            <Link href={route('units.create')}>
                                                {t('units.index.create')}
                                            </Link>
                                        </Button>
                                    ) : undefined
                                }
                            />
                        </CardContent>
                    </Card>

                    <ConfirmDialog
                        open={unitToDelete !== null}
                        title={t('units.index.delete.title')}
                        description={t('units.index.delete.description', {
                            name: unitToDelete?.name ?? '',
                        })}
                        confirmLabel={t('units.actions.delete')}
                        cancelLabel={t('units.actions.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setUnitToDelete(null);
                            }
                        }}
                    />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default UnitsIndex;