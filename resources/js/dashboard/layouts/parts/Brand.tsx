import { useTranslation } from 'react-i18next';
import hilwaMark from '@/assets/hilwa-mark.svg';
import { cn } from '@/lib/cn';

export type BrandProps = {
    /** Keeps the mark only, for the collapsed icon rail. */
    collapsed?: boolean;
    className?: string;
};

/** Hilwa brand lockup: the water mark plus the wordmark and tagline. */
export function Brand({ collapsed = false, className }: BrandProps) {
    const { t } = useTranslation();

    return (
        <span className={cn('flex items-center gap-2.5', className)}>
            <img src={hilwaMark} alt={collapsed ? 'Hilwa' : ''} className="h-8 w-6 shrink-0" />
            {collapsed ? null : (
                <span className="flex flex-col">
                    <span className="text-2xl font-semibold leading-none text-foreground">
                        hilwa
                    </span>
                    <span className="mt-1.5 text-xs font-medium tracking-wide text-muted">
                        {t('shell.tagline')}
                    </span>
                </span>
            )}
        </span>
    );
}
