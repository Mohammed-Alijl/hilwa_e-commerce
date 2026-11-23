import { Head, router, usePoll } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { KpiGrid } from '@/components/dashboard/KpiGrid';
import { RevenueOrdersChart } from '@/components/dashboard/RevenueOrdersChart';
import { OrderStatusDonut } from '@/components/dashboard/OrderStatusDonut';
import { LatestOrdersTable } from '@/components/dashboard/LatestOrdersTable';
import { LowStockTable } from '@/components/dashboard/LowStockTable';
import { TopSellingTable } from '@/components/dashboard/TopSellingTable';
import { DashboardSideCards } from '@/components/dashboard/DashboardSideCards';
import { DateRangeMenu } from '@/components/ui/date-range-menu';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { DashboardSummaryProps } from '@/types/dashboard';

/** Renders the analytics dashboard landing page. */
const DashboardIndex = Object.assign(
    function DashboardIndexContent(props: DashboardSummaryProps) {
        const { t } = useTranslation();

        usePoll(60000, {
            only: [
                'kpis',
                'revenueSeries',
                'statusCounts',
                'latestOrders',
                'lowStock',
                'topSelling',
                'alerts',
                'driverSnapshot',
                'cashOnHand',
                'lastUpdatedAt',
            ],
        });

        const changeRange = (range: string) => {
            router.get(
                route('dashboard'),
                { range },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        };

        return (
            <>
                <Head title={t('dashboard.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('dashboard.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">{t('dashboard.description')}</p>
                        </div>
                        <DateRangeMenu
                            value={props.filters.range}
                            label={t('dashboard.range.label')}
                            options={[
                                { value: 'today', label: t('dashboard.range.today') },
                                { value: '7d', label: t('dashboard.range.7d') },
                                { value: '30d', label: t('dashboard.range.30d') },
                            ]}
                            onChange={changeRange}
                        />
                    </header>
                    <KpiGrid kpis={props.kpis} />
                    <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                        <RevenueOrdersChart data={props.revenueSeries} />
                        <OrderStatusDonut statusCounts={props.statusCounts} />
                    </div>
                    <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                        <LatestOrdersTable orders={props.latestOrders} />
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                            <LowStockTable products={props.lowStock} />
                        </div>
                    </div>
                    <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                        <TopSellingTable products={props.topSelling} />
                        <DashboardSideCards
                            alerts={props.alerts}
                            driverSnapshot={props.driverSnapshot}
                            cashOnHand={props.cashOnHand}
                        />
                    </div>
                </div>
            </>
        );
    },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default DashboardIndex;
