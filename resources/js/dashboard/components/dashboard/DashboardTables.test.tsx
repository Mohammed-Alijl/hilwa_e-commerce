import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LowStockTable } from './LowStockTable';
import { TopSellingTable } from './TopSellingTable';

describe('Dashboard tables', () => {
    it('renders low-stock rows and an empty stock state', () => {
        const { rerender } = render(
            <LowStockTable products={[{ id: 1, name: 'Milk', sku: 'MILK-1', quantity: 2 }]} />,
        );

        expect(screen.getByText('Milk')).toBeInTheDocument();
        expect(screen.getByText('MILK-1')).toBeInTheDocument();

        rerender(<LowStockTable products={[]} />);
        expect(screen.getByText('No low-stock products')).toBeInTheDocument();
    });

    it('renders top-selling product sales', () => {
        render(
            <TopSellingTable
                products={[{ id: 1, name: 'Milk', sku: 'MILK-1', unitsSold: 3, revenue: 24.99 }]}
            />,
        );

        expect(screen.getByText('Milk')).toBeInTheDocument();
        expect(screen.getByText('3')).toBeInTheDocument();
    });
});
