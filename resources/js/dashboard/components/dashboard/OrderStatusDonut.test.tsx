import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { OrderStatus } from '@/types/models';
import { OrderStatusDonut } from './OrderStatusDonut';

const counts = (overrides: Partial<Record<OrderStatus, number>> = {}) => ({
    pending: 0,
    confirmed: 0,
    assigned: 0,
    out_for_delivery: 0,
    delivered: 0,
    cancelled: 0,
    returned: 0,
    ...overrides,
});

describe('OrderStatusDonut', () => {
    it('handles a zero total without division by zero', () => {
        render(<OrderStatusDonut statusCounts={counts()} />);

        expect(screen.queryByText(/delivered/i)).not.toBeInTheDocument();
    });

    it('renders status counts and a delivered percentage', () => {
        render(<OrderStatusDonut statusCounts={counts({ delivered: 3, pending: 1 })} />);

        expect(screen.getByText('75.0%')).toBeInTheDocument();
        expect(screen.getByText('4')).toBeInTheDocument();
    });
});
