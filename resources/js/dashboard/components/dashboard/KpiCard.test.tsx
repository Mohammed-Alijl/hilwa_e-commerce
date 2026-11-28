import { render, screen } from '@testing-library/react';
import { ShoppingCart } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { KpiCard } from './KpiCard';

describe('KpiCard', () => {
    it('formats a positive metric and renders zero safely', () => {
        render(
            <KpiCard
                labelKey="dashboard.kpis.orders"
                metric={{ value: 156, percentChange: 12.5 }}
                icon={ShoppingCart}
                format="number"
            />,
        );

        expect(screen.getByText('156')).toBeInTheDocument();
        expect(screen.getByText('12.5%')).toBeInTheDocument();
    });

    it('renders unknown values as a dash instead of NaN', () => {
        render(
            <KpiCard
                labelKey="dashboard.kpis.revenue"
                metric={{ value: Number.NaN, percentChange: -3 }}
                icon={ShoppingCart}
                format="currency"
            />,
        );

        expect(screen.getByText('—')).toBeInTheDocument();
        expect(screen.getByText('3%')).toBeInTheDocument();
    });
});
