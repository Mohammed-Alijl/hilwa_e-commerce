import { Head, router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RevenueOrdersChart } from '@/components/dashboard/RevenueOrdersChart';
import { DateRangeMenu } from '@/components/ui/date-range-menu';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ReportSummaryProps } from '@/types/reports';

/** Renders the reports index page with sales and performance analytics. */
const ReportsIndex = Object.assign(
    function ReportsIndexContent(props: ReportSummaryProps) {
        const { t } = useTranslation();

        const changeRange = (range: string) => {
            router.get(
                route('reports.index'),
                { range },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        };

        return (
            <>
                <Head title={t('reports.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('reports.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('reports.index.description')}
                            </p>
                        </div>
                        <DateRangeMenu
                            value={props.filters.range}
                            label={t('reports.range.label')}
                            options={[
                                { value: 'today', label: t('reports.range.today') },
                                { value: '7d', label: t('reports.range.7d') },
                                { value: '30d', label: t('reports.range.30d') },
                                { value: 'custom', label: t('reports.range.custom') },
                            ]}
                            onChange={changeRange}
                        />
                    </header>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('reports.index.orders')}
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-foreground">
                                {props.salesSummary.orderCount.toLocaleString()}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('reports.index.revenue')}
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-foreground">
                                {props.salesSummary.netRevenue.toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('reports.index.averageOrderValue')}
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-foreground">
                                {props.salesSummary.averageOrderValue.toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}
                            </p>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <p className="text-xs font-medium text-muted uppercase tracking-wider">
                                {t('reports.index.codPending')}
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-foreground">
                                {props.financialSummary.cod_pending_collection.toLocaleString(
                                    undefined,
                                    {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    },
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <RevenueOrdersChart
                            data={props.revenueByPeriod.map((point) => ({
                                bucket: point.bucket,
                                revenue: point.revenue,
                                orders: point.order_count,
                            }))}
                        />
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <h2 className="text-sm font-semibold text-foreground mb-4">
                                {t('reports.index.orderStatus')}
                            </h2>
                            <div className="space-y-3">
                                {Object.entries(props.orderStatusBreakdown).map(
                                    ([status, count]) => (
                                        <div
                                            key={status}
                                            className="flex items-center justify-between py-2"
                                        >
                                            <span className="text-sm text-muted">
                                                {status.replace(/_/g, ' ')}
                                            </span>
                                            <span className="text-sm font-medium text-foreground">
                                                {count}
                                            </span>
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <h2 className="text-sm font-semibold text-foreground mb-4">
                                {t('reports.index.topProducts')}
                            </h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-subtle">
                                            <th className="text-left pb-2 text-muted text-xs">
                                                {t('reports.index.columns.product')}
                                            </th>
                                            <th className="text-right pb-2 text-muted text-xs">
                                                {t('reports.index.columns.units')}
                                            </th>
                                            <th className="text-right pb-2 text-muted text-xs">
                                                {t('reports.index.columns.revenue')}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-subtle">
                                        {props.topSellingProducts.map((product) => (
                                            <tr key={product.id} className="hover:bg-muted/50">
                                                <td className="py-3 text-foreground">
                                                    {product.name}
                                                </td>
                                                <td className="py-3 text-right text-foreground">
                                                    {product.unitsSold}
                                                </td>
                                                <td className="py-3 text-right text-foreground">
                                                    {product.revenue.toLocaleString(undefined, {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div className="rounded-xl border border-subtle bg-surface p-6">
                            <h2 className="text-sm font-semibold text-foreground mb-4">
                                {t('reports.index.driverPerformance')}
                            </h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-subtle">
                                            <th className="text-left pb-2 text-muted text-xs">
                                                {t('reports.index.columns.driver')}
                                            </th>
                                            <th className="text-right pb-2 text-muted text-xs">
                                                {t('reports.index.columns.orders')}
                                            </th>
                                            <th className="text-right pb-2 text-muted text-xs">
                                                {t('reports.index.columns.revenue')}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-subtle">
                                        {props.driverPerformance.map((driver) => (
                                            <tr key={driver.id} className="hover:bg-muted/50">
                                                <td className="py-3 text-foreground">
                                                    {driver.name}
                                                </td>
                                                <td className="py-3 text-right text-foreground">
                                                    {driver.order_count}
                                                </td>
                                                <td className="py-3 text-right text-foreground">
                                                    {driver.total_revenue.toLocaleString(
                                                        undefined,
                                                        {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        },
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    <div className="rounded-xl border border-subtle bg-surface p-6">
                        <h2 className="text-sm font-semibold text-foreground mb-4">
                            {t('reports.index.recentOrders')}
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-subtle">
                                        <th className="text-left pb-2 text-muted text-xs">
                                            {t('reports.index.columns.order')}
                                        </th>
                                        <th className="text-left pb-2 text-muted text-xs">
                                            {t('reports.index.columns.customer')}
                                        </th>
                                        <th className="text-left pb-2 text-muted text-xs">
                                            {t('reports.index.columns.driver')}
                                        </th>
                                        <th className="text-left pb-2 text-muted text-xs">
                                            {t('reports.index.columns.status')}
                                        </th>
                                        <th className="text-right pb-2 text-muted text-xs">
                                            {t('reports.index.columns.total')}
                                        </th>
                                        <th className="text-left pb-2 text-muted text-xs">
                                            {t('reports.index.columns.placedAt')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-subtle">
                                    {props.recentOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-muted/50">
                                            <td className="py-3 text-foreground font-mono">
                                                {order.order_number}
                                            </td>
                                            <td className="py-3 text-foreground">
                                                {order.customer_name ?? t('reports.index.guest')}
                                            </td>
                                            <td className="py-3 text-foreground">
                                                {order.driver_name ?? t('reports.index.unassigned')}
                                            </td>
                                            <td className="py-3 text-foreground">
                                                <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium border-transparent">
                                                    {order.status.replace(/_/g, ' ')}
                                                </span>
                                            </td>
                                            <td className="py-3 text-right text-foreground">
                                                {order.total.toLocaleString(undefined, {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })}
                                            </td>
                                            <td className="py-3 text-foreground text-muted text-xs">
                                                {order.placed_at ?? '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default ReportsIndex;
