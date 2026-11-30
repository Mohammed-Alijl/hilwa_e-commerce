import { Link } from '@inertiajs/react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { ReturnRequestRow } from '@/types/return-requests';

export type ReturnRequestTableProps = {
    returnRequests: ReturnRequestRow[];
    onDelete?: (returnRequest: ReturnRequestRow) => void;
    canEdit?: boolean;
};

/** Return request list table with order, customer, reason, status and actions. */
export function ReturnRequestTable({
    returnRequests,
    onDelete,
    canEdit = false,
}: ReturnRequestTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<ReturnRequestRow>[] = [
        {
            id: 'orderNumber',
            header: t('returnRequests.table.order'),
            cell: (request) => request.orderNumber,
        },
        {
            id: 'customerName',
            header: t('returnRequests.table.customer'),
            cell: (request) => request.customerName ?? t('returnRequests.table.guest'),
        },
        {
            id: 'reason',
            header: t('returnRequests.table.reason'),
            cell: (request) => request.reason,
        },
        {
            id: 'status',
            header: t('returnRequests.table.status'),
            cell: (request) => (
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
            ),
        },
        {
            id: 'requestedAt',
            header: t('returnRequests.table.requestedAt'),
            cell: (request) => request.requestedAt ?? '—',
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('returnRequests.table.actions')}</span>,
            className: 'text-end',
            cell: (request) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('return-requests.edit', request.id)}
                                aria-label={t('returnRequests.table.edit', { id: request.id })}
                            >
                                <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            </Link>
                        </Button>
                    ) : null}
                    {onDelete ? (
                        <Button
                            variant="danger"
                            size="icon"
                            className="text-muted hover:text-destructive"
                            onClick={() => onDelete(request)}
                            aria-label={t('returnRequests.table.delete', { id: request.id })}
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
            emptyAction={
                <Link
                    href={route('return-requests.create')}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {t('returnRequests.index.createReturnRequest')}
                </Link>
            }
        />
    );
}
