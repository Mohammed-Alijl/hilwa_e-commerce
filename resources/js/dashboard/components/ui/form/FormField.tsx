import type { ReactElement, ReactNode } from 'react';
import { FieldError } from '@/components/ui/field-error';
import { Label } from '@/components/ui/label';

export type FormFieldProps = {
    name: string;
    label: ReactNode;
    error?: string;
    required?: boolean;
    children: ReactNode;
    description?: ReactNode;
};

/** Shared labelled form field with accessible validation text. */
export function FormField({
    name,
    label,
    error,
    required = false,
    children,
    description,
}: FormFieldProps): ReactElement {
    const errorId = `${name}-error`;
    const descriptionId = `${name}-description`;

    return (
        <div className="space-y-2">
            <Label htmlFor={name}>
                {label}
                {required ? (
                    <span className="text-danger" aria-hidden="true">
                        {' '}
                        *
                    </span>
                ) : null}
            </Label>
            <div
                aria-describedby={
                    [description ? descriptionId : undefined, error ? errorId : undefined]
                        .filter(Boolean)
                        .join(' ') || undefined
                }
            >
                {children}
            </div>
            {description ? (
                <p id={descriptionId} className="text-xs text-muted">
                    {description}
                </p>
            ) : null}
            <FieldError id={errorId}>{error}</FieldError>
        </div>
    );
}
