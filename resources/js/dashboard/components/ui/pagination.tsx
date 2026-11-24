import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { PaginatedLink } from '@/types/pagination';

export type PaginationProps = {
    /** Laravel paginator links; null URLs render as disabled steps. */
    links: PaginatedLink[];
    className?: string;
};

function displayLabel(label: string, t: (key: string) => string): string {
    if (/previous/i.test(label)) {
        return t('pagination.previous');
    }

    if (/next/i.test(label)) {
        return t('pagination.next');
    }

    return label.replace(/&[^;]+;/g, '');
}

/** Page steps driven by the server paginator; state and scroll stay put. */
export function Pagination({ links, className }: PaginationProps): ReactElement {
    const { t } = useTranslation();

    return (
        <nav aria-label={t('pagination.label')} className={cn('flex justify-end', className)}>
            <ul className="flex items-center gap-1">
                {links.map((link, index) => {
                    const label = displayLabel(link.label, t);
                    const key = `${link.label}-${index}`;
                    const base =
                        'inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm';

                    if (link.active) {
                        return (
                            <li key={key}>
                                <span
                                    aria-current="page"
                                    className={cn(
                                        base,
                                        'border-primary bg-primary text-primary-foreground',
                                    )}
                                >
                                    {label}
                                </span>
                            </li>
                        );
                    }

                    return (
                        <li key={key}>
                            {link.url ? (
                                <Link
                                    href={link.url}
                                    preserveScroll
                                    preserveState
                                    className={cn(
                                        base,
                                        'border-subtle bg-surface text-foreground hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                    )}
                                >
                                    {label}
                                </Link>
                            ) : (
                                <span
                                    aria-disabled="true"
                                    className={cn(base, 'border-subtle text-muted opacity-50')}
                                >
                                    {label}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
