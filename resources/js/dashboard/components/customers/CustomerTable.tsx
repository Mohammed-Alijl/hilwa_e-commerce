import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import { formatMobile } from '@/lib/format';
import type { CustomerDetail } from '@/types/customers';

export type CustomerTableProps = {
    customers: CustomerDetail[];
    onDelete?: (customer: CustomerDetail) => void;
    canEdit?: boolean;
    emptyAction?: ReactNode;
    onView?: (customer: CustomerDetail) => void;
};

/** Customer list table with contact info, status and permission-aware actions. */
export function CustomerTable({
    customers,
    onDelete,
    canEdit = false,
    emptyAction,
    onView,
}: CustomerTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<CustomerDetail>[] = [
        {
            id: 'image',
            header: <span className="sr-only">{t('customers.table.image')}</span>,
            className: 'w-12',
            cell: (customer) =>
                customer.image_url ? (
                    <img
                        src={customer.image_url}
                        alt=""
                        className="h-9 w-9 rounded-lg object-cover"
                    />
                ) : (
                    <span
                        className="block h-9 w-9 rounded-lg bg-surface-muted"
                        aria-hidden="true"
                    />
                ),
        },
        {
            id: 'name',
            header: t('customers.table.name'),
            cell: (customer) =>
                onView ? (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => onView(customer)}
                    >
                        {customer.name}
                    </button>
                ) : (
                    <Link
                        className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={route('customers.show', customer.id)}
                    >
                        {customer.name}
                    </Link>
                ),
        },
        { id: 'email', header: t('customers.table.email'), cell: (customer) => customer.email },
        {
            id: 'mobile_number',
            header: t('customers.table.mobileNumber'),
            cell: (customer) => formatMobile(customer.mobile_number),
        },
        {
            id: 'status',
            header: t('customers.table.status'),
            cell: (customer) => (
                <Badge tone={customer.status ? 'success' : 'neutral'}>
                    {customer.status
                        ? t('customers.status.active')
                        : t('customers.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('customers.table.actions')}</span>,
            className: 'text-end',
            cell: (customer) => (
                <div className="flex items-center justify-end gap-1">
                    {canEdit ? (
                        <Button asChild variant="ghost" size="icon">
                            <Link
                                href={route('customers.edit', customer.id)}
                                aria-label={t('customers.table.edit', { name: customer.name })}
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
                            aria-label={t('customers.table.delete', { name: customer.name })}
                            onClick={() => onDelete(customer)}
                        >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable
            columns={columns}
            rows={customers}
            rowKey={(customer) => String(customer.id)}
            emptyTitle={t('customers.empty.title')}
            emptyDescription={t('customers.empty.description')}
            emptyAction={emptyAction}
        />
    );
}
