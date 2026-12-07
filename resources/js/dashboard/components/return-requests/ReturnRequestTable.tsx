import { Link } from '@inertiajs/react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import { formatDate } from '@/lib/format';
import type { ReturnRequestRow } from '@/types/return-requests';

type Props = {
    returnRequests: ReturnRequestRow[];
    onView?: (request: ReturnRequestRow) => void;
    onDelete?: (request: ReturnRequestRow) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
};

const STATUS_TONE = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    completed: 'neutral',
} as const;

/** Return requests list. */
export function ReturnRequestTable({
    returnRequests,
    onView,
    onDelete,
    canEdit = false,
    emptyAction,
}: Props): ReactElement {
    const { t, i18n } = useTranslation();

    const columns: DataTableColumn<ReturnRequestRow>[] = [
        {
            id: 'order_number',
            header: t('returnRequests.table.order'),
            cell: (request) =>
                onView ? (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => onView(request)}
                    >
                        {request.order_number ?? `#${request.id}`}
                    </button>
                ) : (
                    <Link
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={route('return-requests.show', request.id)}
                    >
                        {request.order_number ?? `#${request.id}`}
                    </Link>
                ),
        },
        {
            id: 'customer_name',
            header: t('returnRequests.table.customer'),
            cell: (request) => request.customer_name ?? '—',
        },
        {
            id: 'reason',
            header: t('returnRequests.table.reason'),
            cell: (request) => <span className="line-clamp-2 max-w-xs">{request.reason}</span>,
        },
        {
            id: 'status',
            header: t('returnRequests.table.status'),
            cell: (request) => (
                <Badge tone={STATUS_TONE[request.status]}>
                    {t(`returnRequests.status.${request.status}`)}
                </Badge>
            ),
        },
        {
            id: 'requested_at',
            header: t('returnRequests.table.requestedAt'),
            cell: (request) => formatDate(request.requested_at, i18n.language),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('returnRequests.table.actions')}</span>,
            className: 'text-end',
            cell: (request) => (
                <div className="flex items-center justify-end gap-1">
                    {onView ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={t('returnRequests.table.view', {
                                name: request.order_number ?? request.id,
                            })}
                            onClick={() => onView(request)}
                        >
                            <Eye className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('return-requests.edit', request.id)}
                                aria-label={t('returnRequests.table.edit', {
                                    name: request.order_number ?? request.id,
                                })}
                            >
                                <Pencil
                                    className="h-3.5 w-3.5"
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />
                            </Link>
                        </Button>
                    ) : null}
                    {onDelete ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-muted hover:text-destructive"
                            onClick={() => onDelete(request)}
                            aria-label={t('returnRequests.table.delete', {
                                name: request.order_number ?? request.id,
                            })}
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable<ReturnRequestRow>
            columns={columns}
            rows={returnRequests}
            rowKey={(request) => String(request.id)}
            emptyTitle={t('returnRequests.empty')}
            emptyAction={emptyAction}
        />
    );
}
