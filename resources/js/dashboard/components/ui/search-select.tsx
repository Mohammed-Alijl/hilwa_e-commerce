import { ChevronDown } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';

export type SearchSelectOption = {
    value: string;
    label: string;
};

export type SearchSelectProps = {
    value: string;
    onValueChange: (value: string) => void;
    /** Server lookup called with the current search term. */
    loadOptions: (query: string) => Promise<SearchSelectOption[]>;
    initialOption?: SearchSelectOption | null;
    placeholder: string;
    searchPlaceholder: string;
    loadingLabel: string;
    emptyLabel: string;
    errorLabel: string;
    id?: string;
    disabled?: boolean;
    className?: string;
    'aria-label'?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
    'aria-required'?: boolean;
};

/** Searchable single-choice lookup with server-loaded options and keyboard support. */
export function SearchSelect({
    value,
    onValueChange,
    loadOptions,
    initialOption,
    placeholder,
    searchPlaceholder,
    loadingLabel,
    emptyLabel,
    errorLabel,
    id,
    disabled,
    className,
    ...aria
}: SearchSelectProps) {
    const listId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const requestId = useRef(0);
    const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [options, setOptions] = useState<SearchSelectOption[]>([]);
    const [selected, setSelected] = useState<SearchSelectOption | null>(initialOption ?? null);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const fetchOptions = useCallback(
        async (term: string): Promise<void> => {
            const currentRequest = ++requestId.current;
            setLoading(true);
            setFailed(false);

            try {
                const next = await loadOptions(term);

                if (currentRequest !== requestId.current) {
                    return;
                }

                setOptions(next);
                setActiveIndex(next.length > 0 ? 0 : -1);
            } catch {
                if (currentRequest === requestId.current) {
                    setOptions([]);
                    setActiveIndex(-1);
                    setFailed(true);
                }
            } finally {
                if (currentRequest === requestId.current) {
                    setLoading(false);
                }
            }
        },
        [loadOptions],
    );

    useEffect(() => {
        if (!open) {
            return;
        }

        const timer = window.setTimeout(
            () => {
                void fetchOptions(query);
            },
            query === '' ? 0 : 250,
        );

        return () => window.clearTimeout(timer);
    }, [open, query, fetchOptions]);

    useEffect(() => {
        if (open) {
            searchRef.current?.focus();
        }
    }, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        function onPointerDown(event: PointerEvent): void {
            if (!rootRef.current?.contains(event.target as Node)) {
                setOpen(false);
                setQuery('');
            }
        }

        document.addEventListener('pointerdown', onPointerDown);

        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open]);

    useEffect(() => {
        optionRefs.current[activeIndex]?.scrollIntoView?.({ block: 'nearest' });
    }, [activeIndex]);

    function close(): void {
        setOpen(false);
        setQuery('');
        triggerRef.current?.focus();
    }

    function choose(option: SearchSelectOption): void {
        setSelected(option);
        onValueChange(option.value);
        close();
    }

    function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((index) => Math.min(index + 1, options.length - 1));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((index) => Math.max(index - 1, 0));
        } else if (event.key === 'Enter') {
            const option = options[activeIndex];
            if (option) {
                event.preventDefault();
                choose(option);
            }
        } else if (event.key === 'Escape') {
            event.preventDefault();
            close();
        } else if (event.key === 'Tab') {
            setOpen(false);
            setQuery('');
        }
    }

    return (
        <div ref={rootRef} className={cn('relative', className)}>
            <button
                ref={triggerRef}
                type="button"
                id={id}
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listId}
                aria-label={aria['aria-label']}
                aria-describedby={aria['aria-describedby']}
                aria-invalid={aria['aria-invalid']}
                aria-required={aria['aria-required']}
                disabled={disabled}
                className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-subtle bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-danger"
                onClick={() => {
                    if (open) {
                        close();
                    } else {
                        setOpen(true);
                    }
                }}
            >
                <span className={cn('truncate text-start', !selected && 'text-muted')}>
                    {selected?.label ?? placeholder}
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            </button>

            {open ? (
                <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-lg border border-subtle bg-surface text-sm text-foreground">
                    <div className="border-b border-subtle p-2">
                        <Input
                            ref={searchRef}
                            value={query}
                            placeholder={searchPlaceholder}
                            autoComplete="off"
                            role="searchbox"
                            aria-controls={listId}
                            aria-label={searchPlaceholder}
                            aria-activedescendant={
                                activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined
                            }
                            className="h-9"
                            onChange={(event) => setQuery(event.currentTarget.value)}
                            onKeyDown={onSearchKeyDown}
                        />
                    </div>

                    {loading ? (
                        <p className="px-3 py-2 text-muted">{loadingLabel}</p>
                    ) : failed ? (
                        <p className="px-3 py-2 text-danger" role="alert">
                            {errorLabel}
                        </p>
                    ) : options.length === 0 ? (
                        <p className="px-3 py-2 text-muted">{emptyLabel}</p>
                    ) : (
                        <div
                            id={listId}
                            role="listbox"
                            aria-label={placeholder}
                            className="max-h-60 overflow-y-auto p-1"
                        >
                            {options.map((option, index) => (
                                <button
                                    key={option.value}
                                    ref={(element) => {
                                        optionRefs.current[index] = element;
                                    }}
                                    type="button"
                                    role="option"
                                    tabIndex={-1}
                                    aria-selected={value === option.value}
                                    className={cn(
                                        'flex h-9 w-full items-center rounded-md px-2 text-start',
                                        index === activeIndex && 'bg-surface-muted',
                                        value === option.value && 'text-primary',
                                    )}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => choose(option)}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            ) : null}
        </div>
    );
}
