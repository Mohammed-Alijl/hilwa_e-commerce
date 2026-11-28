import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { OrderStatus, PaymentStatus } from '@/types/models';
import { Badge, type BadgeProps } from './badge';

export type StatusPillProps = Omit<BadgeProps, 'tone' | 'children'> & {
    status: OrderStatus | PaymentStatus;
};

const ORDER_STATUSES: readonly string[] = [
    'pending',
    'confirmed',
    'assigned',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'returned',
];

const TONES: Record<string, NonNullable<BadgeProps['tone']>> = {
    pending: 'warning',
    confirmed: 'info',
    assigned: 'info',
    out_for_delivery: 'info',
    delivered: 'success',
    cancelled: 'neutral',
    returned: 'danger',
    unpaid: 'warning',
    cash_on_delivery: 'neutral',
    online_paid: 'success',
    refunded: 'info',
};

/** Order or payment status as a tone-mapped pill with a translated label. */
export function StatusPill({ status, ...props }: StatusPillProps): ReactElement {
    const { t } = useTranslation();
    const key = ORDER_STATUSES.includes(status)
        ? `orders.status.${status}`
        : `payments.status.${status}`;

    return (
        <Badge tone={TONES[status] ?? 'neutral'} {...props}>
            {t(key, { defaultValue: status })}
        </Badge>
    );
}
