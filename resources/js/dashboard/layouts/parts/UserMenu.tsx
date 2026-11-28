import { router } from '@inertiajs/react';
import { ChevronDown, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/cn';
import type { AdminUser } from '@/types/inertia';

/** Admin avatar and sign-out action; `showDetails` uses the sidebar's identity row. */
export function UserMenu({
    admin,
    showDetails = false,
}: {
    admin: AdminUser | null;
    showDetails?: boolean;
}) {
    const { t, i18n } = useTranslation();
    if (!admin) return null;
    const name = `${admin.first_name} ${admin.last_name}`.trim();
    const initials = `${admin.first_name.slice(0, 1)}${admin.last_name.slice(0, 1)}`;

    return (
        <DropdownMenu dir={i18n.dir()}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    aria-label={t('shell.accountMenu')}
                    title={t('shell.accountMenu')}
                    className={cn(
                        'h-10 w-10 shrink-0 p-0',
                        showDetails &&
                            'h-16 w-full justify-start gap-3 rounded-xl bg-background px-3 text-start',
                    )}
                >
                    <Avatar className="h-[34px] w-[34px]">
                        {admin.image ? <AvatarImage src={admin.image} /> : null}
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    {showDetails ? (
                        <>
                            <span className="min-w-0 flex-1 whitespace-normal text-xs">
                                <span className="block font-medium">{name}</span>
                                {admin.role ? (
                                    <span className="block font-normal text-muted">
                                        {admin.role}
                                    </span>
                                ) : null}
                            </span>
                            <ChevronDown
                                className="h-4 w-4 shrink-0 text-muted"
                                aria-hidden="true"
                            />
                        </>
                    ) : null}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                    <span className="block text-foreground">{name}</span>
                    {admin.role ? <span className="block">{admin.role}</span> : null}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => router.post(route('admin.logout'))}>
                    <LogOut className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                    {t('shell.signOut')}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
