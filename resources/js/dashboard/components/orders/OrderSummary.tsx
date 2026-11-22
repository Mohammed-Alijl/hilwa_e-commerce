import { usePage } from '@inertiajs/react';
import { useMemo, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusPill } from '@/components/ui/status-pill';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import type { SharedData } from '@/types/inertia';
import type { OrderDetail } from '@/types/models';

/** Shows order totals and the customer, delivery, payment and timing details. */
export function OrderSummary({ order }: { order: OrderDetail }): ReactElement {
    const { t, i18n } = useTranslation();
    const { currency, timezone } = usePage<SharedData>().props;
    const amount = useMemo(
        () => new Intl.NumberFormat(i18n.language, { style: 'currency', currency }),
        [currency, i18n.language],
    );
    const dateTime = useMemo(
        () =>
            new Intl.DateTimeFormat(i18n.language, {
                dateStyle: 'medium',
                timeStyle: 'short',
                timeZone: timezone,
            }),
        [i18n.language, timezone],
    );

    return (
        <div className="grid gap-4 lg:grid-cols-3">
            <Card>
                <CardHeader>
                    <CardTitle>{t('orders.show.summary')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <p className="text-sm text-muted">{t('orders.show.number')}</p>
                    <p className="font-semibold text-foreground">{order.order_number}</p>
                    <div className="flex flex-wrap gap-2">
                        <OrderStatusBadge status={order.status} />
                        <StatusPill status={order.payment_status} />
                    </div>
                    <p className="text-2xl font-semibold tabular-nums">
                        {amount.format(Number(order.total))}
                    </p>
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted">{t('orders.show.subtotal')}</dt>
                            <dd>{amount.format(Number(order.subtotal))}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted">{t('orders.show.deliveryFee')}</dt>
                            <dd>{amount.format(Number(order.delivery_fee))}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted">{t('orders.show.discount')}</dt>
                            <dd>{amount.format(Number(order.discount_total))}</dd>
                        </div>
                    </dl>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('orders.show.customer')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                    <p className="font-medium text-foreground">{order.customer.name}</p>
                    <p className="text-muted">
                        {t('orders.show.customerId', { id: order.customer.id })}
                    </p>
                    <p className="pt-2 text-muted">{t('orders.show.driver')}</p>
                    <p className="font-medium text-foreground">
                        {order.driver?.name ?? t('orders.show.noDriver')}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('orders.show.timeline')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                    <div>
                        <p className="text-muted">{t('orders.show.placedAt')}</p>
                        <p>{dateTime.format(new Date(order.placed_at))}</p>
                    </div>
                    {order.delivered_at ? (
                        <div>
                            <p className="text-muted">{t('orders.show.deliveredAt')}</p>
                            <p>{dateTime.format(new Date(order.delivered_at))}</p>
                        </div>
                    ) : null}
                    {order.cash_collected_at ? (
                        <div>
                            <p className="text-muted">{t('orders.show.cashCollectedAt')}</p>
                            <p>{dateTime.format(new Date(order.cash_collected_at))}</p>
                        </div>
                    ) : null}
                    {order.notes ? (
                        <div>
                            <p className="text-muted">{t('orders.show.notes')}</p>
                            <p className="whitespace-pre-wrap">{order.notes}</p>
                        </div>
                    ) : null}
                </CardContent>
            </Card>
        </div>
    );
}
