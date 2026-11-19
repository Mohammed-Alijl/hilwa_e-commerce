import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';

export type ChartValueKind = 'currency' | 'count';

export type ChartTooltipEntry = {
    name?: string;
    value?: number | string;
    color?: string;
};

export type ChartTooltipProps = {
    active?: boolean;
    payload?: ChartTooltipEntry[];
    label?: string | number;
    kind?: ChartValueKind;
    className?: string;
};

const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });

/** Format a chart value with thousands separators; currency appends the shared SAR code. */
export function formatChartValue(value: number, kind: ChartValueKind): string {
    const formatted = numberFormat.format(value);

    return kind === 'currency' ? `${formatted} SAR` : formatted;
}

/** Token-styled Recharts tooltip; pass as `content` and set the value kind. */
export function ChartTooltip({
    active,
    payload,
    label,
    kind = 'count',
    className,
}: ChartTooltipProps): ReactElement | null {
    if (!active || !payload?.length) {
        return null;
    }

    return (
        <div
            className={cn(
                'rounded-lg border border-subtle bg-surface px-3 py-2 text-xs',
                className,
            )}
        >
            {label !== undefined && label !== '' ? (
                <p className="mb-1 font-medium text-foreground">{label}</p>
            ) : null}
            <ul className="flex flex-col gap-1">
                {payload.map((entry, index) => (
                    <li
                        key={`${entry.name ?? 'value'}-${index}`}
                        className="flex items-center gap-2"
                    >
                        {entry.color ? (
                            <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: entry.color }}
                                aria-hidden="true"
                            />
                        ) : null}
                        {entry.name ? <span className="text-muted">{entry.name}</span> : null}
                        <span className="font-medium tabular-nums text-foreground">
                            {formatChartValue(Number(entry.value ?? 0), kind)}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
