import type { ReactElement } from 'react';
import { StatusPill } from '@/components/ui/status-pill';
import type { OrderStatus } from '@/types/models';

/** Renders an order lifecycle status using the shared translated status pill. */
export function OrderStatusBadge({ status }: { status: OrderStatus }): ReactElement {
    return <StatusPill status={status} />;
}
