import { usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/hooks/use-permissions';
import { cn } from '@/lib/cn';
import { activeNavRoute, containsRoute, navItems, visibleNavItems } from '@/layouts/nav';
import { SidebarItem } from '@/layouts/parts/SidebarItem';

export type SidebarProps = {
    /** Icon-only rail; nested groups link to their first permitted destination. */
    collapsed?: boolean;
    /** Closes the mobile drawer when a link is followed. */
    onNavigate?: () => void;
};

/** Permission-aware navigation shared by the desktop rail and mobile drawer. */
export function Sidebar({ collapsed = false, onNavigate }: SidebarProps) {
    const { t } = useTranslation();
    const { url } = usePage();
    const { can } = usePermissions();
    const items = visibleNavItems(navItems, can);
    const activeRoute = activeNavRoute(items, url);

    return (
        <nav aria-label={t('shell.navigation')} className="px-2">
            <ul className={cn('flex flex-col gap-0.5', collapsed && 'items-center')}>
                {items.map((item) => (
                    <SidebarItem
                        key={`${item.labelKey}:${containsRoute(item, activeRoute)}`}
                        item={item}
                        depth={0}
                        collapsed={collapsed}
                        activeRoute={activeRoute}
                        onNavigate={onNavigate}
                    />
                ))}
            </ul>
        </nav>
    );
}
