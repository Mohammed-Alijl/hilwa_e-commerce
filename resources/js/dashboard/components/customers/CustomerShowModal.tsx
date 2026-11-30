import { Link } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { useTranslation } from 'react-i18next';
import type { CustomerSummary } from '@/types/customers';
import type { ReactElement } from 'react';

export type CustomerShowModalProps = {
    customer: CustomerSummary | null;
    onClose: () => void;
};

/** Modal view of a customer: keeps the app brand and the customer id visible. */
export function CustomerShowModal({ customer, onClose }: CustomerShowModalProps): ReactElement | null {
    const { t } = useTranslation();
    const { can } = usePermissions();
    const appName = (usePage().props as { appName?: string }).appName ?? '';

    if (!customer) {
        return null;
    }

    return (
        <Dialog open={customer !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
            <DialogContent closeLabel={t('common.close')}>
                <DialogHeader>
                    <DialogTitle>
                        {appName} · {t('customers.show.title')}
                    </DialogTitle>
                    <DialogDescription>
                        #{customer.id} · {customer.name}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex items-center gap-4">
                    {customer.image_url ? (
                        <img
                            src={customer.image_url}
                            alt=""
                            className="h-16 w-16 rounded-xl object-cover"
                        />
                    ) : (
                        <span
                            className="block h-16 w-16 rounded-xl bg-surface-muted"
                            aria-hidden="true"
                        />
                    )}
                    <div className="space-y-1">
                        <p className="text-lg font-semibold text-foreground">{customer.name}</p>
                        <Badge tone={customer.status ? 'success' : 'neutral'}>
                            {customer.status
                                ? t('customers.status.active')
                                : t('customers.status.inactive')}
                        </Badge>
                    </div>
                </div>

                <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('customers.show.email')}</dt>
                        <dd>{customer.email}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('customers.show.mobileNumber')}</dt>
                        <dd>{customer.mobile_number}</dd>
                    </div>
                </dl>

                {can('edit_customer') ? (
                    <div className="mt-6 flex justify-end">
                        <Button asChild variant="outline">
                            <Link href={route('customers.edit', customer.id)}>
                                {t('customers.show.edit')}
                            </Link>
                        </Button>
                    </div>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
