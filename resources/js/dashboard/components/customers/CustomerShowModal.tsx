import { Link } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomerOverview } from '@/components/customers/CustomerOverview';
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
import type { CustomerDetail } from '@/types/customers';

export type CustomerShowModalProps = {
    customer: CustomerDetail | null;
    onClose: () => void;
};

/** Wide modal view of a customer: contact info and every address, no page change. */
export function CustomerShowModal({
    customer,
    onClose,
}: CustomerShowModalProps): ReactElement | null {
    const { t } = useTranslation();
    const { can } = usePermissions();

    if (!customer) {
        return null;
    }

    return (
        <Dialog
            open={customer !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent
                closeLabel={t('common.close')}
                className="max-h-[calc(100vh-3rem)] max-w-3xl overflow-y-auto"
            >
                <DialogHeader>
                    <DialogTitle>{t('customers.show.title')}</DialogTitle>
                    <DialogDescription>#{customer.id}</DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex items-center gap-4 border-b border-subtle pb-5">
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
                    <div className="space-y-2">
                        <p className="text-xl font-semibold text-foreground">{customer.name}</p>
                        <Badge tone={customer.status ? 'success' : 'neutral'}>
                            {customer.status
                                ? t('customers.status.active')
                                : t('customers.status.inactive')}
                        </Badge>
                    </div>
                </div>

                <div className="mt-5">
                    <CustomerOverview customer={customer} />
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('common.close')}
                    </Button>
                    {can('edit_customer') ? (
                        <Button asChild>
                            <Link href={route('customers.edit', customer.id)}>
                                {t('customers.show.edit')}
                            </Link>
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
