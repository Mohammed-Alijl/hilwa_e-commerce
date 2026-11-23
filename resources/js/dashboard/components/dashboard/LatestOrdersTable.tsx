import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusPill } from '@/components/ui/status-pill';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { DashboardLatestOrder } from '@/types/dashboard';

export type LatestOrdersTableProps = { orders: DashboardLatestOrder[] };

/** Shows the newest orders for the selected dashboard date range. */
export function LatestOrdersTable({ orders }: LatestOrdersTableProps) {
    const { t, i18n } = useTranslation();

    return (
        <Card className="overflow-hidden">
            <CardHeader className="flex-row items-center justify-between">
                <CardTitle>{t('dashboard.tables.latestOrders')}</CardTitle>
                <Link className="text-sm font-medium text-primary" href={route('orders.index')}>
                    {t('dashboard.tables.viewAll')}
                </Link>
            </CardHeader>
            <CardContent className="p-0">
                {orders.length === 0 ? (
                    <EmptyState title={t('dashboard.tables.emptyOrders')} />
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('orders.index.columns.number')}</TableHead>
                                <TableHead>{t('orders.index.columns.customer')}</TableHead>
                                <TableHead>{t('orders.index.columns.total')}</TableHead>
                                <TableHead>{t('orders.index.columns.status')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map((order) => (
                                <TableRow key={order.id}>
                                    <TableCell>
                                        <Link
                                            className="font-medium text-primary"
                                            href={route('orders.show', order.id)}
                                        >
                                            {order.order_number}
                                        </Link>
                                    </TableCell>
                                    <TableCell>{order.customer_name ?? '—'}</TableCell>
                                    <TableCell>
                                        {new Intl.NumberFormat(i18n.language, {
                                            style: 'currency',
                                            currency: 'SAR',
                                            maximumFractionDigits: 0,
                                        }).format(order.total)}
                                    </TableCell>
                                    <TableCell>
                                        <StatusPill status={order.status} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}
