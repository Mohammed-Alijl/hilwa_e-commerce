import { Head, Link, router } from '@inertiajs/react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { SettingShowModal } from '@/components/settings/SettingShowModal';
import { SettingTable } from '@/components/settings/SettingTable';
import type { SettingRow, SettingsIndexProps } from '@/types/settings';

/** Settings list with permission-gated actions. */
const SettingsIndex = Object.assign(
    function SettingsIndexContent(props: SettingsIndexProps): ReactElement {
        const { t } = useTranslation();
        const { can } = usePermissions();
        const [toShow, setToShow] = useState<SettingRow | null>(null);
        const [toDelete, setToDelete] = useState<SettingRow | null>(null);
        const canCreate = can('add_setting');
        const canEdit = can('edit_setting');

        function confirmDelete(): void {
            if (!toDelete) return;
            router.delete(route('settings.destroy', toDelete.id), {
                preserveScroll: true,
                onFinish: () => setToDelete(null),
            });
        }

        return (
            <>
                <Head title={t('settings.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-semibold text-foreground">
                                {t('settings.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('settings.index.description')}
                            </p>
                        </div>
                        {canCreate ? (
                            <Button asChild>
                                <Link href={route('settings.create')}>
                                    {t('settings.index.createSetting')}
                                </Link>
                            </Button>
                        ) : null}
                    </header>
                    <Card className="overflow-hidden">
                        <SettingTable
                            settings={props.settings}
                            canEdit={canEdit}
                            onView={setToShow}
                            onDelete={can('delete_setting') ? setToDelete : undefined}
                            emptyAction={
                                canCreate ? (
                                    <Button asChild size="sm">
                                        <Link href={route('settings.create')}>
                                            {t('settings.index.createSetting')}
                                        </Link>
                                    </Button>
                                ) : undefined
                            }
                        />
                    </Card>
                    <SettingShowModal setting={toShow} onClose={() => setToShow(null)} />
                    <ConfirmDialog
                        open={toDelete !== null}
                        title={t('settings.dialog.delete.title')}
                        description={t('settings.dialog.delete.description', {
                            name: toDelete?.display_name ?? '',
                        })}
                        confirmLabel={t('settings.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                        destructive
                        onConfirm={confirmDelete}
                        onOpenChange={(open) => {
                            if (!open) setToDelete(null);
                        }}
                    />
                </div>
            </>
        );
    },
    { __scope: true },
    { layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout> },
);

export default SettingsIndex;
