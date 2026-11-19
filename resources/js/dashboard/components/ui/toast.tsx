import * as ToastPrimitive from '@radix-ui/react-toast';
import { X } from 'lucide-react';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import { cn } from '@/lib/cn';

export const ToastProvider = ToastPrimitive.Provider;

/** Top-end stack that holds the toasts; render it once per layout. */
export const ToastViewport = forwardRef<
    ElementRef<typeof ToastPrimitive.Viewport>,
    ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className, ...props }, ref) => (
    <ToastPrimitive.Viewport
        ref={ref}
        className={cn(
            'fixed top-4 end-4 z-50 flex w-full max-w-sm flex-col gap-2 outline-none',
            className,
        )}
        {...props}
    />
));

ToastViewport.displayName = 'ToastViewport';

/**
 * One toast. Radix announces its text through a role="status" live region, so the
 * visible element does not add a second one.
 */
export const Toast = forwardRef<
    ElementRef<typeof ToastPrimitive.Root>,
    ComponentPropsWithoutRef<typeof ToastPrimitive.Root>
>(({ className, ...props }, ref) => (
    <ToastPrimitive.Root
        ref={ref}
        className={cn(
            'pointer-events-auto flex w-full items-start justify-between gap-3 rounded-xl border border-subtle bg-surface p-4 text-sm text-foreground',
            className,
        )}
        {...props}
    />
));

Toast.displayName = 'Toast';

/** Bold first line of a toast. */
export const ToastTitle = forwardRef<
    ElementRef<typeof ToastPrimitive.Title>,
    ComponentPropsWithoutRef<typeof ToastPrimitive.Title>
>(({ className, ...props }, ref) => (
    <ToastPrimitive.Title
        ref={ref}
        className={cn('font-medium text-foreground', className)}
        {...props}
    />
));

ToastTitle.displayName = 'ToastTitle';

/** Secondary line of a toast. */
export const ToastDescription = forwardRef<
    ElementRef<typeof ToastPrimitive.Description>,
    ComponentPropsWithoutRef<typeof ToastPrimitive.Description>
>(({ className, ...props }, ref) => (
    <ToastPrimitive.Description ref={ref} className={cn('text-muted', className)} {...props} />
));

ToastDescription.displayName = 'ToastDescription';

type ToastCloseProps = ComponentPropsWithoutRef<typeof ToastPrimitive.Close> & {
    /** Screen-reader label; pass a translated string. */
    closeLabel?: string;
};

/** Corner dismiss button for a toast. */
export const ToastClose = forwardRef<ElementRef<typeof ToastPrimitive.Close>, ToastCloseProps>(
    ({ className, closeLabel = 'Close', ...props }, ref) => (
        <ToastPrimitive.Close
            ref={ref}
            aria-label={closeLabel}
            className={cn(
                'rounded-md p-1 text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                className,
            )}
            {...props}
        >
            <X className="h-4 w-4" aria-hidden="true" />
        </ToastPrimitive.Close>
    ),
);

ToastClose.displayName = 'ToastClose';
