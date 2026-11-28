import {
    Area,
    Bar,
    CartesianGrid,
    ComposedChart,
    Legend,
    Line,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import {
    ChartContainer,
    chartAxisProps,
    chartGridProps,
} from '@/components/ui/chart/chart-container';
import type { RevenuePoint } from '@/types/dashboard';

export type RevenueOrdersChartProps = {
    data: RevenuePoint[];
};

/** Displays revenue and order volume across the selected date buckets. */
export function RevenueOrdersChart({ data }: RevenueOrdersChartProps) {
    const { t, i18n } = useTranslation();

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.charts.revenueAndOrders')}</CardTitle>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <EmptyState
                        title={t('dashboard.charts.emptyTitle')}
                        description={t('dashboard.charts.emptyDescription')}
                    />
                ) : (
                    <>
                        <ChartContainer height={300}>
                            <ComposedChart
                                data={data}
                                margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                            >
                                <CartesianGrid {...chartGridProps} />
                                <XAxis
                                    dataKey="bucket"
                                    {...chartAxisProps}
                                    tickFormatter={(value: string) => value.slice(-5)}
                                />
                                <YAxis yAxisId="orders" hide />
                                <YAxis
                                    yAxisId="revenue"
                                    orientation={i18n.dir() === 'rtl' ? 'right' : 'left'}
                                    {...chartAxisProps}
                                    tickFormatter={(value: number) =>
                                        new Intl.NumberFormat(i18n.language, {
                                            notation: 'compact',
                                            maximumFractionDigits: 0,
                                        }).format(value)
                                    }
                                />
                                <Tooltip
                                    formatter={(value: number, name: string) =>
                                        name === 'revenue'
                                            ? new Intl.NumberFormat(i18n.language, {
                                                  style: 'currency',
                                                  currency: 'SAR',
                                                  maximumFractionDigits: 0,
                                              }).format(value)
                                            : new Intl.NumberFormat(i18n.language).format(value)
                                    }
                                />
                                <Legend />
                                <Bar
                                    yAxisId="orders"
                                    dataKey="orders"
                                    name={t('dashboard.charts.orders')}
                                    fill="var(--chart-1)"
                                    radius={[4, 4, 0, 0]}
                                />
                                <Area
                                    yAxisId="revenue"
                                    type="monotone"
                                    dataKey="revenue"
                                    name={t('dashboard.charts.revenue')}
                                    fill="var(--chart-2)"
                                    fillOpacity={0.12}
                                    stroke="var(--chart-2)"
                                />
                                <Line
                                    yAxisId="revenue"
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="var(--chart-2)"
                                    strokeWidth={2}
                                    dot={false}
                                    legendType="none"
                                    tooltipType="none"
                                />
                            </ComposedChart>
                        </ChartContainer>
                        <p className="sr-only" aria-live="polite">
                            {t('dashboard.charts.pointCount', { count: data.length })}
                        </p>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
