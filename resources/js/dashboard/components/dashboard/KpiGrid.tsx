import { Box, CircleDollarSign, PackageCheck, ShoppingCart, Truck, Users } from 'lucide-react';
import type { DashboardKpis } from '@/types/dashboard';
import { KpiCard } from '@/components/dashboard/KpiCard';

export type KpiGridProps = {
    kpis: DashboardKpis;
};

/** Renders the dashboard KPI cards in the responsive Figma grid. */
export function KpiGrid({ kpis }: KpiGridProps) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
            <KpiCard
                labelKey="dashboard.kpis.revenue"
                metric={kpis.revenueToday}
                icon={CircleDollarSign}
                format="currency"
            />
            <KpiCard
                labelKey="dashboard.kpis.orders"
                metric={kpis.ordersToday}
                icon={ShoppingCart}
                format="number"
            />
            <KpiCard
                labelKey="dashboard.kpis.activeDeliveries"
                metric={kpis.activeDeliveries}
                icon={Truck}
                format="number"
            />
            <KpiCard
                labelKey="dashboard.kpis.customers"
                metric={kpis.customers}
                icon={Users}
                format="number"
            />
            <KpiCard
                labelKey="dashboard.kpis.drivers"
                metric={kpis.driversOnline}
                icon={PackageCheck}
                format="number"
            />
            <KpiCard
                labelKey="dashboard.kpis.lowStock"
                metric={kpis.lowStockProducts}
                icon={Box}
                format="number"
            />
        </div>
    );
}
