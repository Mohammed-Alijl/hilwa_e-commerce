import { useTranslation } from 'react-i18next';
import { OrderSummary } from '@/types/models';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

/** Order detail view in a modal dialog. */
export function OrderShowModal({
    order,
}: {
    order: OrderSummary;
    drivers: { id: number; name: string }[];
}) {
    const { t, i18n } = useTranslation();

    return (
        <Dialog>
            <DialogContent className="p-6">
                <DialogTitle>{t('orders.show.title', { number: order.order_number })}</DialogTitle>
                <DialogDescription>{t('orders.show.summary')}</DialogDescription>

                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <p className="text-sm text-muted">{t('orders.show.customer')}</p>
                        <p className="font-medium">{order.customer.name}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted">{t('orders.show.driver')}</p>
                        <p className="font-medium">
                            {order.driver ? order.driver.name : t('orders.index.noDriver')}
                        </p>
                    </div>
                </div>

                <div className="mb-4">
                    <p className="text-sm text-muted">{t('orders.index.columns.status')}</p>
                    <span className="font-medium">{t(`orders.status.${order.status}`)}</span>
                </div>

                <div className="mb-4">
                    <p className="text-sm text-muted">{t('orders.index.columns.payment')}</p>
                    <span className="font-medium">
                        {t(`payments.status.${order.payment_status}`)}
                    </span>
                </div>

                <div className="mb-4">
                    <p className="text-sm text-muted">{t('orders.index.columns.total')}</p>
                    <p className="font-medium text-lg">
                        {new Intl.NumberFormat(i18n.language, {
                            style: 'currency',
                            currency: 'SAR',
                            maximumFractionDigits: 2,
                        }).format(Number(order.total))}
                    </p>
                </div>

                <div className="mb-4">
                    <p className="text-sm text-muted">{t('orders.show.placedAt')}</p>
                    <p>
                        {new Intl.DateTimeFormat(i18n.language, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                        }).format(new Date(order.placed_at))}
                    </p>
                </div>

                <DialogFooter>
                    <DialogClose>
                        <Button variant="ghost">{t('common.close')}</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
