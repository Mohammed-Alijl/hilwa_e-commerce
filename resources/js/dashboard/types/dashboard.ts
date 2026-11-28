import type { OrderStatus, PaymentStatus } from '@/types/models';

/** Date range query state accepted by the analytics dashboard. */
export type DashboardFilters = {
    range: 'today' | '7d' | '30d' | 'custom';
    from: string;
    to: string;
};

/** Zero-safe metric value and period-over-period percentage change. */
export type DashboardMetric = {
    value: number;
    percentChange: number;
};

/** KPI values used by the six dashboard summary cards. */
export type DashboardKpis = {
    revenueToday: DashboardMetric;
    ordersToday: DashboardMetric;
    activeDeliveries: DashboardMetric;
    customers: DashboardMetric;
    driversOnline: DashboardMetric;
    lowStockProducts: DashboardMetric;
};

/** One bucket in the hourly or daily revenue and order series. */
export type RevenuePoint = {
    bucket: string;
    revenue: number;
    orders: number;
};

/** Stock details shown in the dashboard low-stock table. */
export type ProductStock = {
    id: number;
    name: string;
    sku: string;
    quantity: number;
};

/** Order and sales totals for a product in the selected date range. */
export type TopSellingProduct = {
    id: number;
    name: string;
    sku: string;
    unitsSold: number;
    revenue: number;
};

/** Counts used by the dashboard alert panel. */
export type DashboardAlerts = {
    unassignedOrders: number;
    lowStock: number;
    pendingReturns: number;
    expiringDiscounts: number;
};

/** Mutually exclusive driver presence totals. */
export type DriverSnapshot = {
    online: number;
    on_delivery: number;
    offline: number;
    total: number;
};

/** Cash not yet collected from delivered cash-on-delivery orders. */
export type CashOnHand = {
    amount: number;
    currency: string;
};

export type DashboardLatestOrder = {
    id: number;
    order_number: string;
    customer_name: string | null;
    status: OrderStatus;
    payment_status: PaymentStatus;
    total: number;
    placed_at: string | null;
};

/** Whitelisted analytics summary returned by DashboardService. */
export type DashboardSummaryProps = {
    filters: DashboardFilters;
    kpis: DashboardKpis;
    revenueSeries: RevenuePoint[];
    statusCounts: Record<OrderStatus, number>;
    latestOrders: DashboardLatestOrder[];
    lowStock: ProductStock[];
    topSelling: TopSellingProduct[];
    alerts: DashboardAlerts;
    driverSnapshot: DriverSnapshot;
    cashOnHand: CashOnHand;
    lastUpdatedAt: string;
};
