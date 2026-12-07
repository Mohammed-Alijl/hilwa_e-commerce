import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ReturnRequestFilters } from '@/components/return-requests/ReturnRequestFilters';
import { ReturnRequestShowModal } from '@/components/return-requests/ReturnRequestShowModal';
import { ReturnRequestTable } from '@/components/return-requests/ReturnRequestTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ReturnRequestRow, ReturnRequestsIndexProps } from '@/types/return-requests';

/** Return requests list with search/status/pagination and permission-gated actions. */
const ReturnRequestsIndex = Object.assign(
    function ReturnRequestsIndexContent({
        returnRequests,
        filters,
    }: ReturnRequestsIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [toShow, setToShow] = useState<ReturnRequestRow | null>(null);
        const [toDelete, setToDelete] = useState<ReturnRequestRow | null>(null);
        const canCreate = can('add_return');
        const canEdit = can('edit_return');

        function confirmDelete(): void {
            if (!toDelete) return;
            router.delete(route('return-requests.destroy', toDelete.id), {
                preserveScroll: true,
                onFinish: () => setToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('returnRequests.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('returnRequests.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('returnRequests.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('return-requests.create')}>
                                    {t('returnRequests.index.createReturnRequest')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <ReturnRequestFilters filters={filters} />

                    <Card className="overflow-hidden">
                        {returnRequests.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('returnRequests.index.results', {
                                    from: number.format(returnRequests.from ?? 0),
                                    to: number.format(returnRequests.to ?? 0),
                                    total: number.format(returnRequests.total),
                                })}
                            </div>
                        ) : null}
                        <ReturnRequestTable
                            returnRequests={returnRequests.data}
                            canEdit={canEdit}
                            onView={setToShow}
                            onDelete={can('delete_return') ? setToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('return-requests.create')}>
                                            {t('returnRequests.index.createReturnRequest')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {returnRequests.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={returnRequests.links} />
                            </div>
                        ) : null}
                    </Card>

                    <ReturnRequestShowModal request={toShow} onClose={() => setToShow(null)} />
                    <ConfirmDialog
                        open={toDelete !== null}
                        title={t('returnRequests.dialog.delete.title')}
                        description={t('returnRequests.dialog.delete.description', {
                            name: toDelete?.order_number ?? '',
                        })}
                        confirmLabel={t('returnRequests.dialog.delete.confirm')}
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

export default ReturnRequestsIndex;
