import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import {
    forwardRef,
    type ComponentPropsWithoutRef,
    type ElementRef,
    type HTMLAttributes,
    type ReactElement,
} from 'react';
import { cn } from '@/lib/cn';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

type DialogContentProps = ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    /** Screen-reader label for the corner close button; pass a translated string. */
    closeLabel?: string;
};

/** Modal panel: Radix traps focus, closes on Escape and returns focus to the trigger. */
export const DialogContent = forwardRef<
    ElementRef<typeof DialogPrimitive.Content>,
    DialogContentProps
>(({ className, children, closeLabel = 'Close', ...props }, ref) => (
    <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-foreground/40" />
        <DialogPrimitive.Content
            ref={ref}
            aria-modal="true"
            className={cn(
                'fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-subtle bg-surface p-6 focus:outline-none',
                className,
            )}
            {...props}
        >
            {children}
            <DialogPrimitive.Close
                aria-label={closeLabel}
                className="absolute end-4 top-4 rounded-md p-1 text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <X className="h-4 w-4" aria-hidden="true" />
            </DialogPrimitive.Close>
        </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
));

DialogContent.displayName = 'DialogContent';

/** Title block inside a dialog; the title is what names the dialog for screen readers. */
export function DialogHeader({
    className,
    ...props
}: HTMLAttributes<HTMLDivElement>): ReactElement {
    return <div className={cn('flex flex-col gap-1.5 pe-8', className)} {...props} />;
}

/** Dialog heading, required for an accessible name. */
export const DialogTitle = forwardRef<
    ElementRef<typeof DialogPrimitive.Title>,
    ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Title
        ref={ref}
        className={cn('text-lg font-semibold text-foreground', className)}
        {...props}
    />
));

DialogTitle.displayName = 'DialogTitle';

/** Supporting line under the dialog title. */
export const DialogDescription = forwardRef<
    ElementRef<typeof DialogPrimitive.Description>,
    ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Description
        ref={ref}
        className={cn('text-sm text-muted', className)}
        {...props}
    />
));

DialogDescription.displayName = 'DialogDescription';

/** Action row pinned to the bottom of the dialog. */
export function DialogFooter({
    className,
    ...props
}: HTMLAttributes<HTMLDivElement>): ReactElement {
    return <div className={cn('mt-6 flex justify-end gap-2', className)} {...props} />;
}
