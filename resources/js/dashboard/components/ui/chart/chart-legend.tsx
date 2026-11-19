import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';

/** Chart series palette in token order; use with Recharts stroke/fill props. */
export const CHART_COLORS = [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
    'var(--chart-6)',
] as const;

export type ChartLegendItem = {
    label: string;
    /** Defaults to the next palette colour by index. */
    color?: string;
};

export type ChartLegendProps = {
    items: ChartLegendItem[];
    className?: string;
};

/** Token-coloured legend; Recharts' own legend is disabled in favour of this row. */
export function ChartLegend({ items, className }: ChartLegendProps): ReactElement {
    return (
        <ul className={cn('flex flex-wrap items-center gap-3 text-xs text-muted', className)}>
            {items.map((item, index) => (
                <li key={item.label} className="flex items-center gap-1.5">
                    <span
                        className="h-2 w-2 rounded-full"
                        style={{
                            backgroundColor:
                                item.color ?? CHART_COLORS[index % CHART_COLORS.length],
                        }}
                        aria-hidden="true"
                    />
                    {item.label}
                </li>
            ))}
        </ul>
    );
}
