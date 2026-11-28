import { forwardRef, type ReactNode } from 'react';
import { Button, type ButtonProps } from './button';

export type IconButtonProps = Omit<ButtonProps, 'size' | 'children' | 'aria-label'> & {
    /** Screen-reader label; an icon-only control has no visible text. */
    'aria-label': string;
    children: ReactNode;
};

/** Square icon-only button; the accessible label is required by the type. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
    ({ className, ...props }, ref) => (
        <Button ref={ref} size="icon" className={className} {...props} />
    ),
);

IconButton.displayName = 'IconButton';
