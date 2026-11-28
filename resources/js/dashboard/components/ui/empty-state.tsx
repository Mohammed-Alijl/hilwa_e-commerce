import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type EmptyStateProps = {
    title: string;
    description?: string;
    /** One action, usually a Button or a link rendered as a button. */
    action?: ReactNode;
    icon?: LucideIcon;
    className?: string;
};

/** One-line empty state: what is missing and the single action that fixes it. */
export function EmptyState({
    title,
    description,
    action,
    icon: Icon,
    className,
}: EmptyStateProps): ReactElement {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center gap-2 px-6 py-12 text-center',
                className,
            )}
        >
            {Icon ? <Icon className="h-8 w-8 text-muted" aria-hidden="true" /> : null}
            <p className="text-sm font-medium text-foreground">{title}</p>
            {description ? <p className="max-w-sm text-sm text-muted">{description}</p> : null}
            {action ? <div className="mt-2">{action}</div> : null}
        </div>
    );
}
