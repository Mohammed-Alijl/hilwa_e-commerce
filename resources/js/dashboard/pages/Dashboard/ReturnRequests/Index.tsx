import { Head, router, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ReturnRequestTable } from '@/components/return-requests/ReturnRequestTable';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ReturnRequestsIndexProps } from '@/types/return-requests';

/** Renders the return requests index page with delete confirmation. */
const ReturnRequestsIndex = Object.assign(
    function ReturnRequestsIndexContent(props: ReturnRequestsIndexProps) {
        const { t } = useTranslation();
        const deleteForm = useForm<{ returnRequestId: number | null }>({
            returnRequestId: null,
        });

        function handleDelete(returnRequest: { id: number; orderNumber: string }): void {
            deleteForm.setData('returnRequestId', returnRequest.id);
        }

        function confirmDelete(): void {
            router.delete(
                route('return-requests.destroy', deleteForm.data.returnRequestId ?? 0),
                { preserveState: true, onSuccess: () => deleteForm.reset() }
            );
        }

        return (
            <>
                <Head title={t('returnRequests.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('returnRequests.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('returnRequests.index.description')}
                            </p>
                        </div>
                        <a
                            href={route('return-requests.create')}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('returnRequests.index.createReturnRequest')}
                        </a>
                    </header>
                    <ReturnRequestTable
                        returnRequests={props.returnRequests}
                        onDelete={handleDelete}
                        canEdit
                    />
                    <ConfirmDialog
                        open={deleteForm.data.returnRequestId !== null}
                        onOpenChange={(open) => {
                            if (!open) deleteForm.reset();
                        }}
                        onConfirm={confirmDelete}
                        title={t('returnRequests.dialog.delete.title')}
                        description={t('returnRequests.dialog.delete.description')}
                        confirmLabel={t('returnRequests.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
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

export default ReturnRequestsIndex;
