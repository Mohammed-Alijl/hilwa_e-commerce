import { Menu } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/lib/cn';
import { Brand } from './parts/Brand';

const STORAGE_KEY = 'hilwa.dashboard.sidebar';

function readCollapsed(): boolean {
    try {
        return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
        return false;
    }
}

/** Brand row, navigation slot and footer; shared by the rail and the mobile drawer. */
function SidebarPanel({ collapsed }: { collapsed: boolean }) {
    const { t } = useTranslation();

    return (
        <>
            <div
                className={cn(
                    'flex h-[72px] shrink-0 items-center',
                    collapsed ? 'justify-center' : 'px-5',
                )}
            >
                <Brand collapsed={collapsed} />
            </div>
            <div className="flex-1 overflow-y-auto px-2" />
            {collapsed ? null : (
                <p className="px-5 py-4 text-xs font-medium uppercase tracking-wider text-muted">
                    {t('shell.backOffice')}
                </p>
            )}
        </>
    );
}

/** Persistent admin shell: fixed sidebar, sticky header and the scrolling page area. */
export function DashboardLayout({ children }: { children: ReactNode }) {
    const { t } = useTranslation();
    const [collapsed, setCollapsed] = useState(readCollapsed);
    const [drawerOpen, setDrawerOpen] = useState(false);

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, String(collapsed));
        } catch {
            // Private mode blocks storage; the in-memory state still works for this visit.
        }
    }, [collapsed]);

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <aside
                aria-label={t('shell.sidebar')}
                data-collapsed={collapsed}
                className={cn(
                    'sticky top-0 hidden h-screen shrink-0 flex-col border-e border-subtle bg-surface lg:flex',
                    collapsed ? 'w-[72px]' : 'w-[232px]',
                )}
            >
                <SidebarPanel collapsed={collapsed} />
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-1 border-b border-subtle bg-surface px-3 lg:px-5">
                    <IconButton
                        variant="ghost"
                        aria-label={
                            collapsed ? t('shell.expandSidebar') : t('shell.collapseSidebar')
                        }
                        onClick={() => setCollapsed((value) => !value)}
                        className="hidden text-muted lg:inline-flex"
                    >
                        <Menu className="h-5 w-5" aria-hidden="true" />
                    </IconButton>
                    <IconButton
                        variant="ghost"
                        aria-label={t('shell.openNavigation')}
                        onClick={() => setDrawerOpen(true)}
                        className="text-muted lg:hidden"
                    >
                        <Menu className="h-5 w-5" aria-hidden="true" />
                    </IconButton>
                    <div className="min-w-0 flex-1" />
                </header>

                <main className="flex-1 p-6 lg:p-8">{children}</main>
            </div>

            <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
                <DialogContent variant="drawer" closeLabel={t('common.close')}>
                    <DialogTitle className="sr-only">{t('shell.navigation')}</DialogTitle>
                    <div className="flex h-full flex-col">
                        <SidebarPanel collapsed={false} />
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
