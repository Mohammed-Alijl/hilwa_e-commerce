import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RevenueOrdersChart } from './RevenueOrdersChart';

describe('RevenueOrdersChart', () => {
    it('renders an empty state with no chart points', () => {
        render(<RevenueOrdersChart data={[]} />);

        expect(screen.getByText('No chart data')).toBeInTheDocument();
    });

    it('renders the chart heading for populated data', () => {
        render(
            <RevenueOrdersChart
                data={[{ bucket: '2026-11-22 09:00', revenue: 12480, orders: 156 }]}
            />,
        );

        expect(screen.getByText('Revenue and orders')).toBeInTheDocument();
    });
});
