import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ZoneFilters } from '@/components/zones/ZoneFilters';
import { ZoneTable } from '@/components/zones/ZoneTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ZoneRow, ZonesIndexProps } from '@/types/zones';

/** Zone list with server-owned search, pagination and permission-gated actions. */
const ZonesIndex = Object.assign(
    function ZonesIndexContent({ zones, filters }: ZonesIndexProps): ReactElement {
        const { t, i18n } = useTranslation();
        const { can } = usePermissions();
        const number = new Intl.NumberFormat(i18n.language);
        const [zoneToDelete, setZoneToDelete] = useState<ZoneRow | null>(null);
        const canCreate = can('add_zone');
        const canEdit = can('edit_zone');

        function confirmDelete(): void {
            if (!zoneToDelete) return;
            router.delete(route('zones.destroy', zoneToDelete.id), {
                preserveScroll: true,
                onFinish: () => setZoneToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('zones.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('zones.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('zones.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('zones.create')}>
                                    {t('zones.index.createZone')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>
                    <ZoneFilters filters={filters} />
                    <Card className="overflow-hidden">
                        {zones.data.length > 0 ? (
                            <div className="border-b border-subtle px-4 py-3 text-sm text-muted sm:px-5">
                                {t('zones.index.results', {
                                    from: number.format(zones.from ?? 0),
                                    to: number.format(zones.to ?? 0),
                                    total: number.format(zones.total),
                                })}
                            </div>
                        ) : null}
                        <ZoneTable
                            zones={zones.data}
                            canEdit={canEdit}
                            onDelete={can('delete_zone') ? setZoneToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('zones.create')}>
                                            {t('zones.index.createZone')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                        {zones.last_page > 1 ? (
                            <div className="border-t border-subtle p-4 sm:px-5">
                                <Pagination links={zones.links} />
                            </div>
                        ) : null}
                    </Card>
                    <ConfirmDialog
                        open={zoneToDelete !== null}
                        title={t('zones.dialog.delete.title')}
                        description={t('zones.dialog.delete.description', {
                            name: zoneToDelete?.name ?? '',
                        })}
                        confirmLabel={t('zones.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) setZoneToDelete(null);
                        }}
                    />
                </div>
            </>
        );
    },
    { __scope: true },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default ZonesIndex;
