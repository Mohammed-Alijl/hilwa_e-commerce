import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ReactElement, ReactNode } from 'react';
import { useTableQuery } from '@/hooks/use-table-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { OrderFilters } from '@/components/orders/OrderFilters';
import { OrderTable } from '@/components/orders/OrderTable';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { OrdersIndexProps, OrderFilters as OrderFilterValues } from '@/types/orders';

/** Order list with server-owned filters, pagination and permission-gated creation. */
const OrdersIndex = Object.assign(
    function OrdersIndexContent({
        orders,
        filters,
        statuses,
        payments,
        drivers,
    }: OrdersIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        // Table query state lives in the URL query string; reset on fresh page load
        // to prevent stale filter state from carrying over between sidebar navigations.
        const { params, setParam, setParams, reset } = useTableQuery();

        return (
            <>
                <Head title={t('orders.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('orders.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('orders.index.description')}
                            </p>
                        </div>
                        {can('add_order') && orders.data.length > 0 ? (
                            <Button asChild>
                                <Link href={route('orders.create')}>
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                    {t('orders.index.create')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>

                    <OrderFilters
                        filters={filters}
                        statuses={statuses}
                        payments={payments}
                        drivers={drivers}
                    />

                    <Card className="overflow-hidden">
                        {orders.data.length === 0 ? (
                            <EmptyState
                                title={t('orders.index.empty.title')}
                                description={t('orders.index.empty.description')}
                                action={
                                    can('add_order') ? (
                                        <Button asChild size="sm">
                                            <Link href={route('orders.create')}>
                                                {t('orders.index.create')}
                                            </Link>
                                        </Button>
                                    ) : undefined
                                }
                            />
                        ) : (
                            <>
                                <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                    {t('orders.index.results', {
                                        from: number.format(orders.from ?? 0),
                                        to: number.format(orders.to ?? 0),
                                        total: number.format(orders.total),
                                    })}
                                </div>
                                <OrderTable orders={orders.data} />
                                {orders.last_page > 1 ? (
                                    <div className="border-t border-subtle p-4 sm:px-5">
                                        <Pagination links={orders.links} />
                                    </div>
                                ) : null}
                            </>
                        )}
                    </Card>
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default OrdersIndex;
