import type { HTMLAttributes, ReactElement } from 'react';
import { cn } from '@/lib/cn';

/** Loading block; size it with width/height utilities to mirror the final layout. */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>): ReactElement {
    return (
        <div
            aria-hidden="true"
            className={cn('animate-pulse rounded-md bg-surface-muted', className)}
            {...props}
        />
    );
}
