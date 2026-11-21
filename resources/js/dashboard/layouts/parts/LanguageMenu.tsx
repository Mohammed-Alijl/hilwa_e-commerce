import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

/** Full-page locale links keep Laravel's locale middleware as the source of truth. */
export function LanguageMenu({
    locale,
    locales,
}: {
    locale: string;
    locales: Record<string, string>;
}) {
    const { t } = useTranslation();

    return (
        <DropdownMenu dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    aria-label={t('shell.language')}
                    className="shrink-0 gap-2 px-2 text-xs text-muted lg:min-w-[90px] lg:justify-between lg:px-3"
                >
                    <span>{t(`shell.languageCode.${locale}`)}</span>
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {Object.entries(locales).map(([code, url]) => (
                    <DropdownMenuItem key={code} asChild>
                        <a
                            href={url}
                            lang={code}
                            aria-current={code === locale ? 'true' : undefined}
                        >
                            {t(`shell.languages.${code}`)}
                        </a>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
