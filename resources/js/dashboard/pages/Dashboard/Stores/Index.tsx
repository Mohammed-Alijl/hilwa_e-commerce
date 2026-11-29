import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StoreTable } from '@/components/stores/StoreTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { StoreSummary } from '@/types/stores';

type StoresIndexProps = {
    stores: StoreSummary[];
};

/** Store catalog list with permission-gated create, edit and delete actions. */
const StoresIndex = Object.assign(
    function StoresIndexContent({ stores }: StoresIndexProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();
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
                    <Card className="overflow-hidden">
                        <CardContent className="p-0">
                            <StoreTable
                                stores={stores}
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
                        </CardContent>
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
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default StoresIndex;
