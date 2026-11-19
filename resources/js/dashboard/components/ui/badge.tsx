import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

const badgeVariants = cva(
    'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium leading-5',
    {
        variants: {
            tone: {
                neutral: 'bg-surface-muted text-muted',
                success: 'bg-success-soft text-success',
                warning: 'bg-warning-soft text-warning-foreground',
                danger: 'bg-danger-soft text-danger',
                info: 'bg-accent text-accent-foreground',
            },
        },
        defaultVariants: {
            tone: 'neutral',
        },
    },
);

export interface BadgeProps
    extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

/** Small status label; the tone maps to a semantic soft/foreground token pair. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
    ({ className, tone, ...props }, ref) => (
        <span ref={ref} className={cn(badgeVariants({ tone }), className)} {...props} />
    ),
);

Badge.displayName = 'Badge';
