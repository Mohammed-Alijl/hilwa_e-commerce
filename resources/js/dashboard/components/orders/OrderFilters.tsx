import { useTranslation } from 'react-i18next';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, type SelectOption } from '@/components/ui/select';
import { useTableQuery } from '@/hooks/use-table-query';
import type { OrderFilters as OrderFilterValues } from '@/types/orders';
import type { OrderStatus, PaymentStatus } from '@/types/models';

export type OrderFiltersProps = {
    filters: OrderFilterValues;
    statuses: OrderStatus[];
    payments: PaymentStatus[];
    drivers: { id: number; name: string }[];
};

/** Server-driven search, status, driver and date filters for the order list. */
export function OrderFilters({ filters, statuses, payments, drivers }: OrderFiltersProps) {
    const { t } = useTranslation();
    const { setParam } = useTableQuery();
    const statusOptions: SelectOption[] = [
        { value: 'all', label: t('orders.index.filters.allStatuses') },
        ...statuses.map((status) => ({ value: status, label: t(`orders.status.${status}`) })),
    ];
    const paymentOptions: SelectOption[] = [
        { value: 'all', label: t('orders.index.filters.allPayments') },
        ...payments.map((payment) => ({ value: payment, label: t(`payments.status.${payment}`) })),
    ];
    const driverOptions: SelectOption[] = [
        { value: 'all', label: t('orders.index.filters.allDrivers') },
        ...drivers.map((driver) => ({ value: String(driver.id), label: driver.name })),
    ];
    const pageSizeOptions: SelectOption[] = [
        { value: '15', label: t('orders.index.filters.rowsOption', { count: 15 }) },
        { value: '30', label: t('orders.index.filters.rowsOption', { count: 30 }) },
        { value: '50', label: t('orders.index.filters.rowsOption', { count: 50 }) },
        { value: '100', label: t('orders.index.filters.rowsOption', { count: 100 }) },
    ];

    function submitSearch(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const value = String(formData.get('search') ?? '').trim();
        setParam('search', value || undefined);
    }

    return (
        <div className="grid gap-4 rounded-xl border border-subtle bg-surface p-4 sm:grid-cols-2 xl:grid-cols-8">
            <form
                className="flex items-end gap-2 sm:col-span-2 xl:col-span-2"
                onSubmit={submitSearch}
            >
                <div className="min-w-0 flex-1">
                    <label
                        htmlFor="order-search"
                        className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                        {t('orders.index.filters.search')}
                    </label>
                    <Input
                        id="order-search"
                        name="search"
                        type="search"
                        defaultValue={filters.search}
                        placeholder={t('orders.index.filters.searchPlaceholder')}
                    />
                </div>
                <Button type="submit" variant="outline">
                    {t('orders.index.filters.apply')}
                </Button>
            </form>

            <div>
                <label
                    htmlFor="order-status"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                    {t('orders.index.filters.status')}
                </label>
                <Select
                    id="order-status"
                    aria-label={t('orders.index.filters.status')}
                    value={filters.status || 'all'}
                    options={statusOptions}
                    placeholder={t('orders.index.filters.allStatuses')}
                    onValueChange={(value) =>
                        setParam('status', value === 'all' ? undefined : value)
                    }
                />
            </div>

            <div>
                <label
                    htmlFor="order-payment"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                    {t('orders.index.filters.payment')}
                </label>
                <Select
                    id="order-payment"
                    aria-label={t('orders.index.filters.payment')}
                    value={filters.payment_status || 'all'}
                    options={paymentOptions}
                    placeholder={t('orders.index.filters.allPayments')}
                    onValueChange={(value) =>
                        setParam('payment_status', value === 'all' ? undefined : value)
                    }
                />
            </div>

            <div>
                <label
                    htmlFor="order-driver"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                    {t('orders.index.filters.driver')}
                </label>
                <Select
                    id="order-driver"
                    aria-label={t('orders.index.filters.driver')}
                    value={filters.driver_id === null ? 'all' : String(filters.driver_id)}
                    options={driverOptions}
                    placeholder={t('orders.index.filters.allDrivers')}
                    onValueChange={(value) =>
                        setParam('driver_id', value === 'all' ? undefined : value)
                    }
                />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:col-span-2 xl:col-span-2">
                <div>
                    <label
                        htmlFor="orders-from"
                        className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                        {t('orders.index.filters.from')}
                    </label>
                    <Input
                        id="orders-from"
                        type="date"
                        value={filters.from}
                        onChange={(event) =>
                            setParam('from', event.currentTarget.value || undefined)
                        }
                    />
                </div>
                <div>
                    <label
                        htmlFor="orders-to"
                        className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                        {t('orders.index.filters.to')}
                    </label>
                    <Input
                        id="orders-to"
                        type="date"
                        value={filters.to}
                        onChange={(event) => setParam('to', event.currentTarget.value || undefined)}
                    />
                </div>
            </div>

            <div className="sm:col-span-2 xl:col-span-1">
                <label
                    htmlFor="orders-per-page"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                    {t('orders.index.filters.rows')}
                </label>
                <Select
                    id="orders-per-page"
                    aria-label={t('orders.index.filters.rows')}
                    value={String(filters.per_page)}
                    options={pageSizeOptions}
                    placeholder={t('orders.index.filters.rowsOption', { count: 15 })}
                    onValueChange={(value) => setParam('per_page', value)}
                />
            </div>
        </div>
    );
}
