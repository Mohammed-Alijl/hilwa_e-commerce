import { usePage } from '@inertiajs/react';
import { useMemo, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { SharedData } from '@/types/inertia';
import type { OrderItem } from '@/types/models';

/** Read-only item snapshots captured when the order was placed. */
export function OrderItemsTable({ items }: { items: OrderItem[] }): ReactElement {
    const { t, i18n } = useTranslation();
    const { currency } = usePage<SharedData>().props;
    const amount = useMemo(
        () => new Intl.NumberFormat(i18n.language, { style: 'currency', currency }),
        [currency, i18n.language],
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('orders.show.items')}</CardTitle>
            </CardHeader>
            <CardContent>
                <Table aria-label={t('orders.show.items')}>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t('orders.show.product')}</TableHead>
                            <TableHead>{t('orders.show.sku')}</TableHead>
                            <TableHead>{t('orders.show.unitPrice')}</TableHead>
                            <TableHead>{t('orders.show.quantity')}</TableHead>
                            <TableHead>{t('orders.show.lineTotal')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.product_name}</TableCell>
                                <TableCell>{item.sku}</TableCell>
                                <TableCell>{amount.format(Number(item.unit_price))}</TableCell>
                                <TableCell>{item.quantity}</TableCell>
                                <TableCell>{amount.format(Number(item.line_total))}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
