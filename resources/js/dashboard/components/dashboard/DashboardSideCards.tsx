import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import type { DashboardAlerts, CashOnHand, DriverSnapshot } from '@/types/dashboard';

export type DashboardSideCardsProps = {
    alerts: DashboardAlerts;
    driverSnapshot: DriverSnapshot;
    cashOnHand: CashOnHand;
};

/** Permission-aware quick actions and operational dashboard cards. */
export function DashboardSideCards({
    alerts,
    driverSnapshot,
    cashOnHand,
}: DashboardSideCardsProps) {
    const { t, i18n } = useTranslation();
    const { can } = usePermissions();
    const actions = [
        { permission: 'add_order', route: 'orders.create', label: 'dashboard.actions.addOrder' },
        {
            permission: 'add_product',
            route: 'products.create',
            label: 'dashboard.actions.addProduct',
        },
        {
            permission: 'add_category',
            route: 'categories.create',
            label: 'dashboard.actions.addCategory',
        },
        {
            permission: 'add_customer',
            route: 'customers.create',
            label: 'dashboard.actions.addCustomer',
        },
        { permission: 'add_driver', route: 'drivers.create', label: 'dashboard.actions.addDriver' },
    ] as const;

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>{t('dashboard.actions.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-2">
                    {actions
                        .filter((action) => can(action.permission))
                        .map((action) => (
                            <Link
                                key={action.route}
                                href={route(action.route)}
                                className="rounded-lg border border-subtle px-3 py-2.5 text-center text-sm font-medium text-foreground hover:bg-surface-muted"
                            >
                                {t(action.label)}
                            </Link>
                        ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('dashboard.alerts.title')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {[
                        ['unassignedOrders', alerts.unassignedOrders],
                        ['lowStock', alerts.lowStock],
                        ['pendingReturns', alerts.pendingReturns],
                        ['expiringDiscounts', alerts.expiringDiscounts],
                    ].map(([key, count]) => (
                        <div
                            key={String(key)}
                            className="flex items-center justify-between text-sm"
                        >
                            <span className="text-muted">
                                {t(`dashboard.alerts.${String(key)}`)}
                            </span>
                            <span className="font-semibold tabular-nums text-foreground">
                                {new Intl.NumberFormat(i18n.language).format(Number(count))}
                            </span>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('dashboard.driver.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-3 text-center">
                    {[
                        ['online', driverSnapshot.online],
                        ['onDelivery', driverSnapshot.on_delivery],
                        ['offline', driverSnapshot.offline],
                    ].map(([key, count]) => (
                        <div key={String(key)}>
                            <p className="text-xl font-semibold text-foreground">
                                {new Intl.NumberFormat(i18n.language).format(Number(count))}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                                {t(`dashboard.driver.${String(key)}`)}
                            </p>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('dashboard.cash.title')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-2xl font-semibold text-foreground">
                        {new Intl.NumberFormat(i18n.language, {
                            style: 'currency',
                            currency: cashOnHand.currency,
                            maximumFractionDigits: 0,
                        }).format(cashOnHand.amount)}
                    </p>
                    <p className="mt-1 text-sm text-muted">{t('dashboard.cash.description')}</p>
                </CardContent>
            </Card>
        </div>
    );
}
