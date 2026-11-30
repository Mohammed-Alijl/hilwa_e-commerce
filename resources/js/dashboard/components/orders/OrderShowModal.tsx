import { useTranslation } from 'react-i18next';
import { useTableQuery } from '@/hooks/use-table-query';
import { OrderSummary } from '@/types/models';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { usePermissions } from '@/hooks/use-permissions';

/** Order detail view in a modal dialog. */
export function OrderShowModal({ order, drivers }: { order: OrderSummary; drivers: { id: number; name: string }[] }) {
    const { t } = useTranslation();
    const { can } = usePermissions();
    const { search, setSearch } = useTableQuery();

    return (
        <Dialog>
            <DialogContent className="p-6">
                <DialogTitle>{t('orders.show.title', { number: order.order_number })}</DialogTitle>
                <DialogDescription>
                    <p className="mt-2 text-sm text-muted">
                        {t('orders.show.back', { back: '< ' + t('orders.index.back') })}
                    </p>
                </DialogDescription>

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
                    <p className="text-sm text-muted">{t('orders.show.status')}</p>
                    <span className="font-medium">
                        {t(`orders.status.${order.status}`)}
                    </span>
                </div>

                <div className="mb-4">
                    <p className="text-sm text-muted">{t('orders.show.payment_status')}</p>
                    <span className="font-medium">
                        {t(`payments.status.${order.payment_status}`)}
                    </span>
                </div>

                <div className="mb-4">
                    <p className="text-sm text-muted">{t('orders.show.total')}</p>
                    <p className="font-medium text-lg">
                        {new Intl.NumberFormat(i18n.language, { style: 'currency', currency: 'SAR', maximumFractionDigits: 2 }).format(Number(order.total))}
                    </p>
                </div>

                <div className="mb-4">
                    <p className="text-sm text-muted">{t('orders.show.placed_at')}</p>
                    <p>{new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(order.placed_at))}</p>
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