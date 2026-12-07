import { Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { usePermissions } from '@/hooks/use-permissions';
import type { SettingRow } from '@/types/settings';

type Props = { setting: SettingRow | null; onClose: () => void };

/** Modal view of a setting. */
export function SettingShowModal({ setting, onClose }: Props): ReactElement | null {
    const { t } = useTranslation();
    const { can } = usePermissions();
    if (!setting) return null;

    const rows = [
        [t('settings.show.displayName'), setting.display_name],
        [t('settings.show.namespace'), setting.namespace],
        [t('settings.show.key'), setting.key],
        [t('settings.show.value'), setting.value ?? '—'],
    ];

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent
                closeLabel={t('common.close')}
                className="max-h-[calc(100vh-3rem)] overflow-y-auto"
            >
                <DialogHeader>
                    <DialogTitle>{t('settings.show.title')}</DialogTitle>
                    <DialogDescription>{setting.key}</DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-b border-subtle pb-5">
                    <p className="text-2xl font-semibold text-foreground">{setting.display_name}</p>
                    <Badge tone="neutral">{setting.type}</Badge>
                </div>

                <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    {rows.map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-3">
                            <dt className="text-muted">{label}</dt>
                            <dd className="font-medium text-foreground">{value}</dd>
                        </div>
                    ))}
                </dl>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('common.close')}
                    </Button>
                    {can('edit_setting') ? (
                        <Button asChild>
                            <Link href={route('settings.edit', setting.id)}>
                                {t('settings.show.editSetting')}
                            </Link>
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
