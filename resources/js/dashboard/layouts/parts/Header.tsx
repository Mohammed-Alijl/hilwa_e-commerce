import { usePage } from '@inertiajs/react';
import { Mail, Maximize, Menu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DialogTrigger } from '@/components/ui/dialog';
import { IconButton } from '@/components/ui/icon-button';
import { LanguageMenu } from './LanguageMenu';
import { UserMenu } from './UserMenu';

async function toggleFullscreen(): Promise<void> {
    try {
        if (document.fullscreenElement) {
            await document.exitFullscreen?.();
        } else {
            await document.documentElement.requestFullscreen?.();
        }
    } catch {
        // Browsers may deny fullscreen; keep the dashboard usable without it.
    }
}

/** Workspace and account controls for the persistent dashboard shell. */
export function Header({
    collapsed,
    onToggleSidebar,
}: {
    collapsed: boolean;
    onToggleSidebar: () => void;
}) {
    const { t } = useTranslation();
    const { auth, locale, locales } = usePage().props;

    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-1 border-b border-subtle bg-surface px-3 lg:gap-3 lg:px-5">
            <IconButton
                variant="ghost"
                aria-label={collapsed ? t('shell.expandSidebar') : t('shell.collapseSidebar')}
                title={collapsed ? t('shell.expandSidebar') : t('shell.collapseSidebar')}
                onClick={onToggleSidebar}
                className="hidden text-muted lg:inline-flex"
            >
                <Menu className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <DialogTrigger asChild>
                <IconButton
                    variant="ghost"
                    aria-label={t('shell.openNavigation')}
                    title={t('shell.openNavigation')}
                    className="text-muted lg:hidden"
                >
                    <Menu className="h-5 w-5" aria-hidden="true" />
                </IconButton>
            </DialogTrigger>
            <span className="text-xs text-muted">{t('shell.workspace')}</span>
            <span className="hidden items-center gap-2 text-xs text-muted lg:ms-5 lg:flex">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-muted" />
                {t('shell.storeStatusUnavailable')}
            </span>
            <div className="min-w-0 flex-1" />
            <IconButton
                variant="ghost"
                aria-label={t('shell.messagesUnavailable')}
                title={t('shell.messagesUnavailable')}
                disabled
                className="shrink-0 text-muted"
            >
                <Mail className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <LanguageMenu locale={locale} locales={locales} />
            <IconButton
                variant="ghost"
                aria-label={t('shell.fullscreen')}
                title={t('shell.fullscreen')}
                onClick={() => void toggleFullscreen()}
                className="shrink-0 text-muted"
            >
                <Maximize className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <UserMenu admin={auth.admin} />
        </header>
    );
}
