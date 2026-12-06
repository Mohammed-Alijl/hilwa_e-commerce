import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { UnitFilters } from '@/components/units/UnitFilters';
import { UnitTable } from '@/components/units/UnitTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { UnitSummary, UnitsIndexProps } from '@/types/units';

/** Unit catalog list with server-owned search, pagination and permission-gated actions. */
const UnitsIndex = Object.assign(
    function UnitsIndexContent({ units, filters }: UnitsIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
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
                                <Link href={route('units.create')}>{t('units.index.create')}</Link>
                            </Button>
                        ) : null}
                    </header>

                    <UnitFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {units.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('units.index.results', {
                                    from: number.format(units.from ?? 0),
                                    to: number.format(units.to ?? 0),
                                    total: number.format(units.total),
                                })}
                            </div>
                        ) : null}
                        <UnitTable
                            units={units.data}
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
                        {units.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={units.links} />
                            </div>
                        ) : null}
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
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default UnitsIndex;
