import { Cell, Pie, PieChart, Tooltip } from 'recharts';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart/chart-container';
import type { OrderStatus } from '@/types/models';

export type OrderStatusDonutProps = {
    statusCounts: Record<OrderStatus, number>;
};

const STATUS_ORDER: OrderStatus[] = [
    'pending',
    'confirmed',
    'assigned',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'returned',
];

const STATUS_COLORS: Record<OrderStatus, string> = {
    pending: 'var(--chart-1)',
    confirmed: 'var(--chart-2)',
    assigned: 'var(--chart-3)',
    out_for_delivery: 'var(--chart-4)',
    delivered: 'var(--chart-5)',
    cancelled: 'var(--chart-6)',
    returned: 'var(--muted-foreground)',
};

/** Displays order distribution and delivered percentage. */
export function OrderStatusDonut({ statusCounts }: OrderStatusDonutProps) {
    const { t } = useTranslation();
    const entries = STATUS_ORDER.map((status) => ({
        status,
        value: Number(statusCounts[status]) || 0,
    })).filter((entry) => Number.isFinite(entry.value));
    const total = entries.reduce((sum, entry) => sum + entry.value, 0);
    const delivered = statusCounts.delivered ?? 0;
    const deliveredPercent = total === 0 ? 0 : (delivered / total) * 100;

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.charts.ordersByStatus')}</CardTitle>
            </CardHeader>
            <CardContent>
                {total === 0 ? (
                    <p className="py-8 text-center text-sm text-muted">
                        {t('dashboard.charts.emptyDescription')}
                    </p>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
                        <ChartContainer height={220}>
                            <PieChart>
                                <Pie
                                    data={entries}
                                    dataKey="value"
                                    nameKey="status"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={58}
                                    outerRadius={78}
                                    paddingAngle={2}
                                >
                                    {entries.map((entry) => (
                                        <Cell
                                            key={entry.status}
                                            fill={STATUS_COLORS[entry.status]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ChartContainer>
                        <div className="flex flex-col justify-center">
                            <p className="text-3xl font-semibold text-foreground">{total}</p>
                            <p className="mt-1 text-sm text-muted">
                                <span className="font-medium text-foreground">
                                    {deliveredPercent.toFixed(1)}%
                                </span>{' '}
                                {t('dashboard.charts.delivered')}
                            </p>
                            <div className="mt-4 space-y-2">
                                {entries.map((entry) => (
                                    <div
                                        key={entry.status}
                                        className="flex items-center justify-between gap-3 text-sm"
                                    >
                                        <span className="flex items-center gap-2 text-muted">
                                            <span
                                                className="h-2.5 w-2.5 rounded-full"
                                                style={{
                                                    backgroundColor: STATUS_COLORS[entry.status],
                                                }}
                                            />
                                            {t(`orders.status.${entry.status}`)}
                                        </span>
                                        <span className="font-medium tabular-nums text-foreground">
                                            {entry.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
