import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartTooltip } from './chart-tooltip';

describe('ChartTooltip', () => {
    it('renders a currency value with the shared currency', () => {
        render(
            <ChartTooltip active kind="currency" payload={[{ name: 'Revenue', value: 12480 }]} />,
        );

        expect(screen.getByText('12,480 SAR')).toBeInTheDocument();
    });

    it('renders a count without a currency', () => {
        render(<ChartTooltip active kind="count" payload={[{ name: 'Orders', value: 156 }]} />);

        expect(screen.getByText('156')).toBeInTheDocument();
    });

    it('renders zero instead of treating it as empty', () => {
        render(<ChartTooltip active kind="count" payload={[{ name: 'Returns', value: 0 }]} />);

        expect(screen.getByText('0')).toBeInTheDocument();
    });
});
