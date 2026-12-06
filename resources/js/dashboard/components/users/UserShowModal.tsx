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
import type { UserRow } from '@/types/users';

export type UserShowModalProps = {
    user: UserRow | null;
    onClose: () => void;
};

/** Modal view of a user: contact details, role and address, no page change. */
export function UserShowModal({ user, onClose }: UserShowModalProps): ReactElement | null {
    const { t } = useTranslation();
    const { can } = usePermissions();

    if (!user) {
        return null;
    }

    return (
        <Dialog
            open={user !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent
                closeLabel={t('common.close')}
                className="max-h-[calc(100vh-3rem)] max-w-2xl overflow-y-auto"
            >
                <DialogHeader>
                    <DialogTitle>{t('users.show.title')}</DialogTitle>
                    <DialogDescription>#{user.id}</DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex items-center gap-4 border-b border-subtle pb-5">
                    <img
                        src={user.image_url}
                        alt=""
                        className="h-16 w-16 rounded-xl object-cover"
                    />
                    <div className="space-y-2">
                        <p className="text-xl font-semibold text-foreground">{user.name}</p>
                        {user.role ? <Badge tone="neutral">{user.role}</Badge> : null}
                    </div>
                </div>

                <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('users.show.email')}</dt>
                        <dd className="font-medium text-foreground">{user.email}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('users.show.mobileNumber')}</dt>
                        <dd className="font-medium text-foreground">{user.mobile_number}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('users.show.role')}</dt>
                        <dd className="font-medium text-foreground">{user.role ?? '—'}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('users.show.code')}</dt>
                        <dd className="font-medium text-foreground">{user.code || '—'}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('users.show.city')}</dt>
                        <dd className="font-medium text-foreground">{user.city_name ?? '—'}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('users.show.address')}</dt>
                        <dd className="font-medium text-foreground">{user.address || '—'}</dd>
                    </div>
                </dl>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('common.close')}
                    </Button>
                    {can('edit_user') ? (
                        <Button asChild>
                            <Link href={route('users.edit', user.id)}>
                                {t('users.show.editUser')}
                            </Link>
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
