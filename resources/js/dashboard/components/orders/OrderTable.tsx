import { Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import type { ReactElement } from 'react';
import { StatusPill } from '@/components/ui/status-pill';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { OrderSummary } from '@/types/models';
import { OrderStatusBadge } from './OrderStatusBadge';

/** Displays the paginated order rows with localized money and placement time. */
export function OrderTable({ orders }: { orders: OrderSummary[] }): ReactElement {
    const { t, i18n } = useTranslation();
    const { currency, timezone } = usePage().props;
    const amount = new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency,
        maximumFractionDigits: 2,
    });
    const dateTime = new Intl.DateTimeFormat(i18n.language, {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: timezone,
    });

    return (
        <Table aria-label={t('orders.index.tableLabel')}>
            <TableHeader>
                <TableRow>
                    <TableHead>{t('orders.index.columns.number')}</TableHead>
                    <TableHead>{t('orders.index.columns.customer')}</TableHead>
                    <TableHead>{t('orders.index.columns.total')}</TableHead>
                    <TableHead>{t('orders.index.columns.payment')}</TableHead>
                    <TableHead>{t('orders.index.columns.status')}</TableHead>
                    <TableHead>{t('orders.index.columns.driver')}</TableHead>
                    <TableHead>{t('orders.index.columns.placedAt')}</TableHead>
                    <TableHead>{t('orders.index.columns.action')}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {orders.map((order) => (
                    <TableRow key={order.id}>
                        <TableCell>
                            <Link
                                href={route('orders.show', order.id)}
                                className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {order.order_number}
                            </Link>
                        </TableCell>
                        <TableCell>{order.customer.name}</TableCell>
                        <TableCell className="tabular-nums">
                            {amount.format(Number(order.total))}
                        </TableCell>
                        <TableCell>
                            <StatusPill status={order.payment_status} />
                        </TableCell>
                        <TableCell>
                            <OrderStatusBadge status={order.status} />
                        </TableCell>
                        <TableCell>{order.driver?.name ?? t('orders.index.noDriver')}</TableCell>
                        <TableCell>{dateTime.format(new Date(order.placed_at))}</TableCell>
                        <TableCell>
                            <Link
                                href={route('orders.show', order.id)}
                                className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t('orders.index.view')}
                            </Link>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
