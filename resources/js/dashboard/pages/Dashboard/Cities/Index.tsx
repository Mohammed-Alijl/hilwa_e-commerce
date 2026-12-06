import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CityFilters } from '@/components/cities/CityFilters';
import { CityTable } from '@/components/cities/CityTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { CityRow, CitiesIndexProps } from '@/types/cities';

/** City list with server-owned search, pagination and permission-gated actions. */
const CitiesIndex = Object.assign(
    function CitiesIndexContent({ cities, filters }: CitiesIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [cityToDelete, setCityToDelete] = useState<CityRow | null>(null);
        const canCreate = can('add_city');
        const canEdit = can('edit_city');

        function confirmDelete(): void {
            if (!cityToDelete) return;
            router.delete(route('cities.destroy', cityToDelete.id), {
                preserveScroll: true,
                onFinish: () => setCityToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('cities.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('cities.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('cities.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('cities.create')}>
                                    {t('cities.index.createCity')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>
                    <CityFilters filters={filters} />
                    <Card className="overflow-hidden">
                        {cities.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('cities.index.results', {
                                    from: number.format(cities.from ?? 0),
                                    to: number.format(cities.to ?? 0),
                                    total: number.format(cities.total),
                                })}
                            </div>
                        ) : null}
                        <CityTable
                            cities={cities.data}
                            canEdit={canEdit}
                            onDelete={can('delete_city') ? setCityToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('cities.create')}>
                                            {t('cities.index.createCity')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {cities.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={cities.links} />
                            </div>
                        ) : null}
                    </Card>
                    <ConfirmDialog
                        open={cityToDelete !== null}
                        title={t('cities.dialog.delete.title')}
                        description={t('cities.dialog.delete.description', {
                            name: cityToDelete?.name ?? '',
                        })}
                        confirmLabel={t('cities.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) setCityToDelete(null);
                        }}
                    />
                </div>
            </>
        );
    },
    { __scope: true },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default CitiesIndex;
