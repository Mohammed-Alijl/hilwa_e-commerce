import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import type { DashboardMetric } from '@/types/dashboard';

export type KpiCardProps = {
    labelKey: string;
    metric: DashboardMetric;
    icon: LucideIcon;
    format: 'number' | 'currency';
};

/** Displays one dashboard KPI and its period-over-period change. */
export function KpiCard({ labelKey, metric, icon: Icon, format }: KpiCardProps) {
    const { t, i18n } = useTranslation();
    const value = Number.isFinite(metric.value)
        ? format === 'currency'
            ? new Intl.NumberFormat(i18n.language, {
                  style: 'currency',
                  currency: 'SAR',
                  maximumFractionDigits: 0,
              }).format(metric.value)
            : new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 0 }).format(
                  metric.value,
              )
        : '—';
    const change = Number.isFinite(metric.percentChange) ? metric.percentChange : 0;
    const positive = change >= 0;

    return (
        <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-muted">{t(labelKey)}</p>
                    <p className="mt-2 text-2xl font-semibold text-foreground">{value}</p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
            </div>
            <div
                className={`mt-3 flex items-center gap-1 text-xs font-medium ${positive ? 'text-success' : 'text-danger'}`}
            >
                {positive ? (
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                    <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                    {new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(
                        Math.abs(change),
                    )}
                    %
                </span>
            </div>
        </Card>
    );
}
