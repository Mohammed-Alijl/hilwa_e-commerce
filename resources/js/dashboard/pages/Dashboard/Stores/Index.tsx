import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StoreFilters } from '@/components/stores/StoreFilters';
import { StoreTable } from '@/components/stores/StoreTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { StoreSummary, StoresIndexProps } from '@/types/stores';

/** Store catalog list with server-owned search, pagination and permission-gated actions. */
const StoresIndex = Object.assign(
    function StoresIndexContent({ stores, filters }: StoresIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [storeToDelete, setStoreToDelete] = useState<StoreSummary | null>(null);
        const canCreate = can('add_store');
        const canEdit = can('edit_store');

        function confirmDelete(): void {
            if (!storeToDelete) {
                return;
            }

            router.delete(route('stores.destroy', storeToDelete.id), {
                preserveScroll: true,
                onFinish: () => setStoreToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('stores.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('stores.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('stores.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('stores.create')}>
                                    {t('stores.index.create')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <StoreFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {stores.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('stores.index.results', {
                                    from: number.format(stores.from ?? 0),
                                    to: number.format(stores.to ?? 0),
                                    total: number.format(stores.total),
                                })}
                            </div>
                        ) : null}
                        <StoreTable
                            stores={stores.data}
                            canEdit={canEdit}
                            onDelete={can('delete_store') ? setStoreToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('stores.create')}>
                                            {t('stores.index.create')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {stores.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={stores.links} />
                            </div>
                        ) : null}
                    </Card>

                    <ConfirmDialog
                        open={storeToDelete !== null}
                        title={t('stores.index.delete.title')}
                        description={t('stores.index.delete.description', {
                            name: storeToDelete?.name ?? '',
                        })}
                        confirmLabel={t('stores.actions.delete')}
                        cancelLabel={t('stores.actions.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) {
                                setStoreToDelete(null);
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

export default StoresIndex;
