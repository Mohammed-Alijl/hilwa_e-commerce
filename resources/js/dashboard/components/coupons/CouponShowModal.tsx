import { Link, usePage } from '@inertiajs/react';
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
import { formatDate, formatMoney, formatNumber } from '@/lib/format';
import type { CouponRow } from '@/types/coupons';
import type { SharedData } from '@/types/inertia';

export type CouponShowModalProps = {
    coupon: CouponRow | null;
    onClose: () => void;
};

/** Modal view of a coupon: code, product, dates and value, no page change. */
export function CouponShowModal({ coupon, onClose }: CouponShowModalProps): ReactElement | null {
    const { t, i18n } = useTranslation();
    const { can } = usePermissions();
    const { currency } = usePage<SharedData>().props;

    if (!coupon) {
        return null;
    }

    const value =
        coupon.discount_type === 'fixed'
            ? formatMoney(coupon.discount_value, i18n.language, currency)
            : `${formatNumber(coupon.discount_value, i18n.language)}%`;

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
                    <DialogTitle>{t('coupons.show.title')}</DialogTitle>
                    <DialogDescription>#{coupon.id}</DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-b border-subtle pb-5">
                    <p className="font-mono text-2xl font-semibold tracking-wide text-foreground">
                        {coupon.code}
                    </p>
                    <Badge tone="neutral">
                        {coupon.discount_type === 'fixed'
                            ? t('coupons.type.fixed')
                            : t('coupons.type.percent')}
                    </Badge>
                </div>

                <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('coupons.show.product')}</dt>
                        <dd className="font-medium text-foreground">{coupon.product_name}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('coupons.show.value')}</dt>
                        <dd className="font-medium text-foreground">{value}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('coupons.show.startDate')}</dt>
                        <dd className="font-medium text-foreground">
                            {formatDate(coupon.start_date, i18n.language)}
                        </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t('coupons.show.endDate')}</dt>
                        <dd className="font-medium text-foreground">
                            {formatDate(coupon.end_date, i18n.language)}
                        </dd>
                    </div>
                </dl>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('common.close')}
                    </Button>
                    {can('edit_coupon') ? (
                        <Button asChild>
                            <Link href={route('coupons.edit', coupon.id)}>
                                {t('coupons.show.editCoupon')}
                            </Link>
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
