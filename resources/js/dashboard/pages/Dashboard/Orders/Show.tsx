import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OrderActions } from '@/components/orders/OrderActions';
import { OrderItemsTable } from '@/components/orders/OrderItemsTable';
import { OrderSummary } from '@/components/orders/OrderSummary';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { OrderShowProps } from '@/types/orders';

/** Order detail page with permission-gated lifecycle and assignment actions. */
const ShowOrder = Object.assign(
    function ShowOrderContent({
        order,
        drivers,
        available_statuses,
    }: OrderShowProps): ReactElement {
        const { t } = useTranslation();

        return (
            <>
                <Head title={t('orders.show.title', { number: order.order_number })} />
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('orders.index')}
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('orders.show.back')}
                            </Link>
                            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                                {t('orders.show.title', { number: order.order_number })}
                            </h1>
                        </div>
                    </header>

                    <OrderActions
                        order={order}
                        drivers={drivers}
                        availableStatuses={available_statuses}
                    />
                    <OrderSummary order={order} />
                    <OrderItemsTable items={order.items} />
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default ShowOrder;
