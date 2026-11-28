import { usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/cn';
import { Brand } from './parts/Brand';
import { Sidebar } from './parts/Sidebar';
import { Header } from './parts/Header';
import { UserMenu } from './parts/UserMenu';
import { FlashToasts } from './parts/FlashToasts';

const STORAGE_KEY = 'hilwa.dashboard.sidebar';

function readCollapsed(): boolean {
    try {
        return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
        return false;
    }
}

/** Brand row, navigation and footer; shared by the rail and the mobile drawer. */
function SidebarPanel({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
    const { t } = useTranslation();
    const { auth } = usePage().props;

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
            <div className={cn('shrink-0 pb-4', collapsed ? 'flex justify-center' : 'px-3 pt-5')}>
                <UserMenu admin={auth.admin} showDetails={!collapsed} />
            </div>
            <div className="flex-1 overflow-y-auto py-2">
                <Sidebar collapsed={collapsed} onNavigate={onNavigate} />
            </div>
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
        <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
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
                    <Header
                        collapsed={collapsed}
                        onToggleSidebar={() => setCollapsed((value) => !value)}
                    />

                    <main className="flex-1 p-6 lg:p-8">{children}</main>
                    <FlashToasts />
                </div>

                <DialogContent
                    variant="drawer"
                    closeLabel={t('common.close')}
                    aria-describedby={undefined}
                >
                    <DialogTitle className="sr-only">{t('shell.navigation')}</DialogTitle>
                    <div className="flex h-full flex-col">
                        <SidebarPanel collapsed={false} onNavigate={() => setDrawerOpen(false)} />
                    </div>
                </DialogContent>
            </div>
        </Dialog>
    );
}
