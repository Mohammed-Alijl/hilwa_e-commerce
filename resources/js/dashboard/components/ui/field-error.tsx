import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** Validation message announced assertively; link it to the input with aria-describedby. */
export const FieldError = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
    ({ className, children, ...props }, ref) =>
        children ? (
            <p ref={ref} role="alert" className={cn('text-xs text-danger', className)} {...props}>
                {children}
            </p>
        ) : null,
);

FieldError.displayName = 'FieldError';
