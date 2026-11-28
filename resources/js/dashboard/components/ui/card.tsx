import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** White panel with the hairline border that gives the dashboard its depth. */
export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn('rounded-xl border border-subtle bg-surface', className)}
            {...props}
        />
    ),
);

Card.displayName = 'Card';

/** Title block above a card's content. */
export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div ref={ref} className={cn('flex flex-col gap-1 p-5', className)} {...props} />
    ),
);

CardHeader.displayName = 'CardHeader';

/** Card heading; pair with CardDescription for the supporting line. */
export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
    ({ className, children, ...props }, ref) => (
        <h2
            ref={ref}
            className={cn('text-base font-semibold text-foreground', className)}
            {...props}
        >
            {children}
        </h2>
    ),
);

CardTitle.displayName = 'CardTitle';

/** Secondary line under a card title. */
export const CardDescription = forwardRef<
    HTMLParagraphElement,
    HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
    <p ref={ref} className={cn('text-sm text-muted', className)} {...props} />
));

CardDescription.displayName = 'CardDescription';

/** Main card body; the top padding is removed when it follows a header. */
export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div ref={ref} className={cn('p-5 pt-0', className)} {...props} />
    ),
);

CardContent.displayName = 'CardContent';
