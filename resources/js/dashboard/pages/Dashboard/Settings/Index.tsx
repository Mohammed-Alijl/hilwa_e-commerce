import { Head, router, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { SettingTable } from '@/components/settings/SettingTable';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { SettingsIndexProps } from '@/types/settings';

/** Renders the settings index page with delete confirmation. */
const SettingsIndex = Object.assign(
    function SettingsIndexContent(props: SettingsIndexProps) {
        const { t } = useTranslation();
        const deleteForm = useForm<{ settingId: number | null }>({
            settingId: null,
        });

        function handleDelete(setting: { id: number; displayName: string }): void {
            deleteForm.setData('settingId', setting.id);
        }

        function confirmDelete(): void {
            router.delete(
                route('settings.destroy', deleteForm.data.settingId ?? 0),
                { preserveState: true, onSuccess: () => deleteForm.reset() }
            );
        }

        return (
            <>
                <Head title={t('settings.index.title')} />
                <div className="space-y-6">
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold leading-tight text-foreground">
                                {t('settings.index.title')}
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                {t('settings.index.description')}
                            </p>
                        </div>
                        <a
                            href={route('settings.create')}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('settings.index.createSetting')}
                        </a>
                    </header>
                    <SettingTable
                        settings={props.settings}
                        onDelete={handleDelete}
                        canEdit
                    />
                    <ConfirmDialog
                        open={deleteForm.data.settingId !== null}
                        onOpenChange={(open) => {
                            if (!open) deleteForm.reset();
                        }}
                        onConfirm={confirmDelete}
                        title={t('settings.dialog.delete.title')}
                        description={t('settings.dialog.delete.description')}
                        confirmLabel={t('settings.dialog.delete.confirm')}
                        cancelLabel={t('common.cancel')}
                    />
                </div>
            </>
        );
    },
    { __scope: true },
    {
        layout: (page: ReactNode) => <DashboardLayout>{page}</DashboardLayout>,
    },
);

export default SettingsIndex;
