import { Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { PermissionOption, RolesShowProps } from '@/types/roles';

const PROTECTED_ROLE = 'Admin';

function label(name: string, group: string): string {
    const action = name.endsWith(`_${group}`) ? name.slice(0, -(group.length + 1)) : name;
    return action.replace(/[-_]/g, ' ');
}

/** Role details with grouped granted permissions. */
const RolesShow = Object.assign(
    function RolesShowContent(props: RolesShowProps): ReactElement {
        const { t } = useTranslation();
        const role = props.role;
        const groups = Object.entries(props.groupedPermissions) as [string, PermissionOption[]][];
        const granted = new Set(role.permissions);
        const visibleGroups = groups.filter(([, items]) =>
            items.some((item) => granted.has(item.name)),
        );

        return (
            <>
                <Head title={t('roles.show.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {role.name}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('roles.show.permissionsCount', {
                                    count: role.permissions_count,
                                })}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {role.name !== PROTECTED_ROLE ? (
                                <Button asChild>
                                    <Link href={route('roles.edit', role.id)}>
                                        {t('roles.show.editRole')}
                                    </Link>
                                </Button>
                            ) : null}
                            <Button variant="outline" asChild>
                                <Link href={route('roles.index')}>{t('roles.index.back')}</Link>
                            </Button>
                        </div>
                    </header>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {visibleGroups.map(([group, items]) => {
                            const itemsGranted = items.filter((item) => granted.has(item.name));
                            return (
                                <Card key={group}>
                                    <CardHeader className="border-b border-subtle py-4">
                                        <CardTitle className="text-sm font-semibold capitalize">
                                            {group.replace(/[-_]/g, ' ')}
                                            <span className="ms-2 text-xs font-normal text-muted">
                                                {itemsGranted.length}/{items.length}
                                            </span>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid gap-2 p-4">
                                        {itemsGranted.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center gap-2 text-sm text-foreground"
                                            >
                                                <span
                                                    className="h-1.5 w-1.5 rounded-full bg-primary"
                                                    aria-hidden="true"
                                                />
                                                <span className="capitalize">
                                                    {label(item.name, group)}
                                                </span>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </>
        );
    },
    { __scope: true },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default RolesShow;
