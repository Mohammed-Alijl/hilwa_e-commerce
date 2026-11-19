import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { OrderStatus, PaymentStatus } from '@/types/models';
import { StatusPill } from './status-pill';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    assigned: 'Assigned',
    out_for_delivery: 'Out for delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    returned: 'Returned',
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
    unpaid: 'Unpaid',
    cash_on_delivery: 'Cash on delivery',
    online_paid: 'Online paid',
    refunded: 'Refunded',
};

describe('StatusPill', () => {
    it('renders a translated label for every order status', () => {
        for (const [status, label] of Object.entries(ORDER_STATUS_LABELS)) {
            render(<StatusPill status={status as OrderStatus} />);

            expect(screen.getByText(label)).toBeInTheDocument();
        }
    });

    it('renders a translated label for every payment status', () => {
        for (const [status, label] of Object.entries(PAYMENT_STATUS_LABELS)) {
            render(<StatusPill status={status as PaymentStatus} />);

            expect(screen.getByText(label)).toBeInTheDocument();
        }
    });

    it('falls back to the raw value for an unknown status', () => {
        render(<StatusPill status={'mystery' as OrderStatus} />);

        expect(screen.getByText('mystery')).toBeInTheDocument();
    });
});
