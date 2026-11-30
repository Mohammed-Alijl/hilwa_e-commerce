import { Pencil } from 'lucide-react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable';
import type { AddressRow } from '@/types/addresses';

export type AddressTableProps = {
    addresses: AddressRow[];
    onEdit?: (address: AddressRow) => void;
};

/** Address list table with key details and permission-aware actions. */
export function AddressTable({ addresses, onEdit }: AddressTableProps): ReactElement {
    const { t } = useTranslation();

    const columns: DataTableColumn<AddressRow>[] = [
        {
            id: 'address_one',
            header: t('addresses.table.addressOne'),
            cell: (address) => address.address_one,
        },
        {
            id: 'city',
            header: t('addresses.table.city'),
            cell: (address) => address.city_name,
        },
        {
            id: 'useFor',
            header: t('addresses.table.useFor'),
            cell: (address) => address.use_for,
        },
        {
            id: 'status',
            header: t('addresses.table.status'),
            cell: (address) => (
                <Badge tone={address.status ? 'success' : 'danger'}>
                    {address.status ? t('addresses.status.active') : t('addresses.status.inactive')}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: <span className="sr-only">{t('addresses.table.actions')}</span>,
            className: 'text-end',
            cell: (address) => (
                <div className="flex items-center justify-end gap-1">
                    {onEdit ? (
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => onEdit(address)}
                            aria-label={t('addresses.table.edit', { name: address.address_one })}
                        >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </Button>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <DataTable<AddressRow>
            columns={columns}
            rows={addresses}
            rowKey={(address) => String(address.id)}
            emptyTitle={t('addresses.empty')}
        />
    );
}
