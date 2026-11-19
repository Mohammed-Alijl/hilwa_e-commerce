import { CalendarDays, ChevronDown } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from './button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from './dropdown-menu';

export type DateRangeOption = {
    value: string;
    label: string;
};

export type DateRangeMenuProps = {
    value: string;
    options: DateRangeOption[];
    onChange: (value: string) => void;
    /** Accessible name for the trigger; pass a translated string. */
    label: string;
    className?: string;
};

/** Compact "This month"-style range picker; the caller owns the selected value. */
export function DateRangeMenu({
    value,
    options,
    onChange,
    label,
    className,
}: DateRangeMenuProps): ReactElement {
    const selected = options.find((option) => option.value === value) ?? options[0];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" aria-label={label} className={className}>
                    <CalendarDays className="h-4 w-4 text-muted" aria-hidden="true" />
                    <span>{selected?.label}</span>
                    <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {options.map((option) => (
                    <DropdownMenuItem key={option.value} onSelect={() => onChange(option.value)}>
                        {option.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
