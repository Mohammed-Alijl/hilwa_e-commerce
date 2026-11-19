import {
    forwardRef,
    type HTMLAttributes,
    type ReactElement,
    type TableHTMLAttributes,
    type TdHTMLAttributes,
    type ThHTMLAttributes,
} from 'react';
import { cn } from '@/lib/cn';

/** Horizontal scroll container around a full-width table. */
export function Table({
    className,
    ...props
}: TableHTMLAttributes<HTMLTableElement>): ReactElement {
    return (
        <div className="w-full overflow-x-auto">
            <table
                className={cn('w-full border-collapse text-sm text-foreground', className)}
                {...props}
            />
        </div>
    );
}

/** Grouped column headings on the muted fill. */
export const TableHeader = forwardRef<
    HTMLTableSectionElement,
    HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <thead
        ref={ref}
        className={cn('bg-surface-muted text-xs font-medium text-muted', className)}
        {...props}
    />
));

TableHeader.displayName = 'TableHeader';

export const TableBody = forwardRef<
    HTMLTableSectionElement,
    HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => <tbody ref={ref} className={className} {...props} />);

TableBody.displayName = 'TableBody';

/** Row with the shared hairline divider and hover fill. */
export const TableRow = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement>>(
    ({ className, ...props }, ref) => (
        <tr
            ref={ref}
            className={cn(
                'border-b border-subtle last:border-0 hover:bg-surface-muted/60',
                className,
            )}
            {...props}
        />
    ),
);

TableRow.displayName = 'TableRow';

/** Column heading; sticky so it stays visible while the table scrolls. */
export const TableHead = forwardRef<HTMLTableCellElement, ThHTMLAttributes<HTMLTableCellElement>>(
    ({ className, ...props }, ref) => (
        <th
            ref={ref}
            scope="col"
            className={cn(
                'sticky top-0 z-10 h-10 whitespace-nowrap bg-surface-muted px-3 text-start align-middle font-medium',
                className,
            )}
            {...props}
        />
    ),
);

TableHead.displayName = 'TableHead';

export const TableCell = forwardRef<HTMLTableCellElement, TdHTMLAttributes<HTMLTableCellElement>>(
    ({ className, ...props }, ref) => (
        <td
            ref={ref}
            className={cn('whitespace-nowrap px-3 py-3 text-start align-middle', className)}
            {...props}
        />
    ),
);

TableCell.displayName = 'TableCell';
