import type { OrderStatus, PaymentStatus } from '@/types/models';

/** Date range query state accepted by the reports page. */
export type ReportFilters = {
    range: 'today' | '7d' | '30d' | 'custom';
    from: string;
    to: string;
};

/** Aggregate sales metrics for the selected period. */
export type SalesSummary = {
    orderCount: number;
    grossTotal: number;
    netRevenue: number;
    deliveryFees: number;
    discounts: number;
    averageOrderValue: number;
};

/** One bucket in the revenue-by-period series. */
export type RevenuePeriod = {
    bucket: string;
    revenue: number;
    orderCount: number;
};

/** Order status counts keyed by status value. */
export type OrderStatusBreakdown = Record<OrderStatus, number>;

/** A top-selling product in the selected period. */
export type TopSellingProduct = {
    id: number;
    name: string;
    sku: string;
    unitsSold: number;
    revenue: number;
};

/** Driver revenue and order count in the selected period. */
export type DriverPerformance = {
    id: number;
    name: string;
    totalRevenue: number;
    orderCount: number;
};

/** Financial summary for the selected period. */
export type FinancialSummary = {
    netRevenue: number;
    codPendingCollection: number;
    currency: string;
};

/** A recent order shown in the reports table. */
export type RecentOrder = {
    id: number;
    orderNumber: string;
    customerName: string | null;
    driverName: string | null;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    total: number;
    placedAt: string | null;
};

/** Whitelisted report summary returned by ReportService. */
export type ReportSummaryProps = {
    filters: ReportFilters;
    salesSummary: SalesSummary;
    revenueByPeriod: RevenuePeriod[];
    orderStatusBreakdown: OrderStatusBreakdown;
    topSellingProducts: TopSellingProduct[];
    driverPerformance: DriverPerformance[];
    financialSummary: FinancialSummary;
    recentOrders: RecentOrder[];
    lastUpdatedAt: string;
};
