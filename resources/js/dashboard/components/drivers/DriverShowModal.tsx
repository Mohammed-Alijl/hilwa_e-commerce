import { Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { DriverOverview } from '@/components/drivers/DriverOverview';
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
import type { DriverDetail } from '@/types/drivers';

export type DriverShowModalProps = {
    driver: DriverDetail | null;
    onClose: () => void;
};

/** Wide modal view of a driver: contact info and location, no page change. */
export function DriverShowModal({
    driver,
    onClose,
}: DriverShowModalProps): ReactElement | null {
    const { t } = useTranslation();
    const { can } = usePermissions();

    if (!driver) {
        return null;
    }

    return (
        <Dialog
            open={driver !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent
                closeLabel={t('common.close')}
                className="max-h-[calc(100vh-3rem)] max-w-3xl overflow-y-auto"
            >
                <DialogHeader>
                    <DialogTitle>{t('drivers.show.title')}</DialogTitle>
                    <DialogDescription>#{driver.id}</DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex items-center gap-4 border-b border-subtle pb-5">
                    {driver.image_url ? (
                        <img
                            src={driver.image_url}
                            alt=""
                            className="h-16 w-16 rounded-xl object-cover"
                        />
                    ) : (
                        <span
                            className="block h-16 w-16 rounded-xl bg-surface-muted"
                            aria-hidden="true"
                        />
                    )}
                    <div className="space-y-2">
                        <p className="text-xl font-semibold text-foreground">{driver.name}</p>
                        <Badge tone={driver.status ? 'success' : 'neutral'}>
                            {driver.status
                                ? t('drivers.status.active')
                                : t('drivers.status.inactive')}
                        </Badge>
                    </div>
                </div>

                <div className="mt-5">
                    <DriverOverview driver={driver} />
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('common.close')}
                    </Button>
                    {can('edit_driver') ? (
                        <Button asChild>
                            <Link href={route('drivers.edit', driver.id)}>
                                {t('drivers.show.edit')}
                            </Link>
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}