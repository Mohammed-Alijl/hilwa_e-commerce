import type { ReactElement } from 'react';
import { ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/cn';

export type ChartContainerProps = {
    /** Fixed height in pixels; prevents layout shift while the chart mounts. */
    height: number;
    /** A single Recharts chart element, for example <LineChart>. */
    children: ReactElement;
    className?: string;
};

/** Fixed-height, full-width frame that lets one Recharts chart resize with its parent. */
export function ChartContainer({ height, children, className }: ChartContainerProps): ReactElement {
    return (
        <div className={cn('w-full', className)} style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
                {children}
            </ResponsiveContainer>
        </div>
    );
}

/** Shared axis styling; colours resolve from the chart tokens. */
export const chartAxisProps = {
    stroke: 'var(--muted-foreground)',
    fontSize: 12,
    tickLine: false,
    axisLine: false,
} as const;

/** Shared grid styling: horizontal hairlines only. */
export const chartGridProps = {
    stroke: 'var(--border)',
    strokeDasharray: '3 3',
    vertical: false,
} as const;
