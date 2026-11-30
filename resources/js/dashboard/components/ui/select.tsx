import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export type SelectOption = {
    value: string;
    label: string;
};

export type SelectProps = {
    options: SelectOption[];
    /** Visible prompt until a value is chosen; pass a translated string. */
    placeholder: string;
    id?: string;
    name?: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    required?: boolean;
    className?: string;
    'aria-label'?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
};

/** Accessible single-choice select built on Radix with the dashboard control styling. */
export function Select({
    options,
    placeholder,
    id,
    name,
    value,
    defaultValue,
    onValueChange,
    disabled,
    required,
    className,
    ...aria
}: SelectProps) {
    return (
        <SelectPrimitive.Root
            value={value}
            defaultValue={defaultValue}
            onValueChange={onValueChange}
            disabled={disabled}
            required={required}
            name={name}
        >
            <SelectPrimitive.Trigger
                id={id}
                aria-label={aria['aria-label']}
                aria-describedby={aria['aria-describedby']}
                aria-invalid={aria['aria-invalid']}
                className={cn(
                    'flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-subtle bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-danger',
                    className,
                )}
            >
                <SelectPrimitive.Value placeholder={placeholder} />
                <SelectPrimitive.Icon asChild>
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                </SelectPrimitive.Icon>
            </SelectPrimitive.Trigger>
            <SelectPrimitive.Portal>
                <SelectPrimitive.Content
                    position="popper"
                    sideOffset={4}
                    className="z-50 max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-subtle bg-surface text-foreground"
                >
                    <SelectPrimitive.Viewport className="p-1">
                        {options.map((option) => (
                            <SelectPrimitive.Item
                                key={option.value}
                                value={option.value}
                                className="relative flex h-9 cursor-pointer select-none items-center rounded-md px-2 pe-8 text-sm outline-none data-[disabled]:pointer-events-none data-[highlighted]:bg-surface-muted data-[state=checked]:text-primary"
                            >
                                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                                <SelectPrimitive.ItemIndicator className="absolute end-2">
                                    <Check className="h-4 w-4" aria-hidden="true" />
                                </SelectPrimitive.ItemIndicator>
                            </SelectPrimitive.Item>
                        ))}
                    </SelectPrimitive.Viewport>
                </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
    );
}
