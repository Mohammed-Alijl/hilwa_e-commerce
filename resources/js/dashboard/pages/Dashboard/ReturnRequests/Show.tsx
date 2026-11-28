import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ReturnRequestsShowProps } from '@/types/return-requests';

/** Renders the return request show page. */
const ReturnRequestsShow = Object.assign(
    function ReturnRequestsShowContent(props: ReturnRequestsShowProps) {
        const { t } = useTranslation();
        const request = props.returnRequest;

        return (
            <>
                <Head title={t('returnRequests.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('returnRequests.show.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('returnRequests.show.description')}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={route('return-requests.edit', request.id)}
                                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('returnRequests.show.editReturnRequest')}
                            </a>
                            <a
                                href={route('return-requests.index')}
                                className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('returnRequests.index.back')}
                            </a>
                        </div>
                    </header>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('returnRequests.show.order')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {request.orderNumber}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('returnRequests.show.customer')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {request.customerName ?? t('returnRequests.table.guest')}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('returnRequests.show.status')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                <Badge
                                    tone={
                                        request.status === 'pending'
                                            ? 'warning'
                                            : request.status === 'approved'
                                                ? 'success'
                                                : request.status === 'rejected'
                                                    ? 'danger'
                                                    : 'neutral'
                                    }
                                >
                                    {request.status.replace(/_/g, ' ')}
                                </Badge>
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('returnRequests.show.requestedAt')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {request.requestedAt ?? '—'}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('returnRequests.show.resolvedAt')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground">
                                {request.resolvedAt ?? '—'}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6 col-span-full">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('returnRequests.show.reason')}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-foreground break-words">
                                {request.reason}
                            </p>
                        </div>
                    </div>
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default ReturnRequestsShow;