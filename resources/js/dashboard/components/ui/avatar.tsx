import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import { cn } from '@/lib/cn';

/** Circular avatar container that swaps the image for initials on load failure. */
export const Avatar = forwardRef<
    ElementRef<typeof AvatarPrimitive.Root>,
    ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
    <AvatarPrimitive.Root
        ref={ref}
        className={cn('relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full', className)}
        {...props}
    />
));

Avatar.displayName = 'Avatar';

/** Avatar photo; hide it from assistive tech because the name sits next to it. */
export const AvatarImage = forwardRef<
    ElementRef<typeof AvatarPrimitive.Image>,
    ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
    <AvatarPrimitive.Image
        ref={ref}
        alt=""
        className={cn('aspect-square h-full w-full object-cover', className)}
        {...props}
    />
));

AvatarImage.displayName = 'AvatarImage';

/** Fallback shown while the photo loads or when it is missing. */
export const AvatarFallback = forwardRef<
    ElementRef<typeof AvatarPrimitive.Fallback>,
    ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
    <AvatarPrimitive.Fallback
        ref={ref}
        className={cn(
            'flex h-full w-full items-center justify-center bg-accent text-xs font-medium text-accent-foreground',
            className,
        )}
        {...props}
    />
));

AvatarFallback.displayName = 'AvatarFallback';
