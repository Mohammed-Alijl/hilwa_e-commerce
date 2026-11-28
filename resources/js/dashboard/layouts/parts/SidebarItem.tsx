import { Link } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { containsRoute, firstLeafRoute, type NavItem } from '@/layouts/nav';
import { cn } from '@/lib/cn';

type SidebarItemProps = {
    item: NavItem;
    depth: number;
    collapsed?: boolean;
    activeRoute?: string;
    onNavigate?: () => void;
};

/** A navigation leaf or expandable group, with labelled links in the collapsed rail. */
export function SidebarItem({
    item,
    depth,
    collapsed = false,
    activeRoute,
    onNavigate,
}: SidebarItemProps) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(() => containsRoute(item, activeRoute));
    const target = collapsed ? firstLeafRoute(item) : item.route;
    const active = collapsed
        ? containsRoute(item, activeRoute)
        : !!target && target === activeRoute;
    const Icon = item.icon;
    const label = t(item.labelKey);
    const className = cn(
        'h-9 w-full justify-start rounded-lg text-start text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
        depth === 0 ? 'gap-3 px-3' : 'gap-2.5',
        active ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-surface-muted',
        collapsed && 'h-10 w-10 justify-center p-0',
    );
    const style = depth > 0 ? { paddingInlineStart: 36 + (depth - 1) * 16 } : undefined;
    const content = (
        <>
            {depth > 0 ? (
                <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-current" />
            ) : Icon ? (
                <Icon
                    aria-hidden="true"
                    className={cn(
                        'h-[18px] w-[18px] shrink-0',
                        active ? 'text-accent-foreground' : 'text-muted',
                    )}
                />
            ) : null}
            {collapsed ? null : <span className="min-w-0 whitespace-normal">{label}</span>}
        </>
    );

    return (
        <li>
            {target ? (
                <Link
                    href={route(target)}
                    onClick={onNavigate}
                    aria-label={collapsed ? label : undefined}
                    title={collapsed ? label : undefined}
                    aria-current={active ? 'page' : undefined}
                    style={style}
                    className={cn('flex items-center', className)}
                >
                    {content}
                </Link>
            ) : (
                <Button
                    type="button"
                    variant="ghost"
                    aria-expanded={open}
                    onClick={() => setOpen((value) => !value)}
                    style={style}
                    className={className}
                >
                    {content}
                    <ChevronDown
                        aria-hidden="true"
                        className={cn(
                            'ms-auto h-4 w-4 shrink-0 text-muted transition-transform motion-reduce:transition-none',
                            open && 'rotate-180',
                        )}
                    />
                </Button>
            )}
            {!collapsed && open && item.children ? (
                <ul className="mt-0.5 space-y-0.5">
                    {item.children.map((child) => (
                        <SidebarItem
                            key={`${child.labelKey}:${containsRoute(child, activeRoute)}`}
                            item={child}
                            depth={depth + 1}
                            activeRoute={activeRoute}
                            onNavigate={onNavigate}
                        />
                    ))}
                </ul>
            ) : null}
        </li>
    );
}
