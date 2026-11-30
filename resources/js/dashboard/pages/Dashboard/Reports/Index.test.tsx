import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/lib/i18n';
import ReportsIndex from './Index';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return {
        ...actual,
        Head: () => null,
        router: { get: vi.fn() },
        usePage: () => ({
            props: {
                auth: {
                    admin: { id: 1, first_name: 'Admin', last_name: 'User', email: 'a@b.test' },
                    permissions: ['view_report'],
                },
                currency: 'SAR',
                flash: {},
            },
        }),
        Link: ({ href, children, ...props }: ComponentProps<'a'>) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
    };
});

const serverProps = {
    filters: { range: 'today' as const },
    salesSummary: {
        orderCount: 1,
        grossTotal: 110,
        netRevenue: 555,
        deliveryFees: 10,
        discounts: 0,
        averageOrderValue: 110,
    },
    revenueByPeriod: [{ bucket: '2026-11-29 09:00:00', revenue: 110, order_count: 1 }],
    orderStatusBreakdown: {
        pending: 0,
        confirmed: 0,
        assigned: 0,
        out_for_delivery: 0,
        delivered: 1,
        cancelled: 0,
        returned: 0,
    },
    topSellingProducts: [
        { id: 7, name: 'Demo Product', sku: 'DEMO-001', unitsSold: 1, revenue: 100 },
    ],
    driverPerformance: [{ id: 3, name: 'Khalid Al-Ghamdi', total_revenue: 333, order_count: 1 }],
    financialSummary: { net_revenue: 555, cod_pending_collection: 222, currency: 'SAR' },
    recentOrders: [
        {
            id: 9,
            order_number: 'ORD-009',
            customer_name: 'Customer Name',
            driver_name: 'Khalid Al-Ghamdi',
            status: 'delivered' as const,
            payment_status: 'cash_on_delivery' as const,
            total: 444,
            placed_at: '2026-11-29T09:00:00+03:00',
        },
    ],
    lastUpdatedAt: '2026-11-29T10:00:00+03:00',
};

describe('ReportsIndex', () => {
    beforeEach(() => {
        vi.stubGlobal('route', (name: string) => `/${name.replace('.', '/')}`);
    });

    it("renders metrics from the server's snake_case props without crashing", () => {
        render(<ReportsIndex {...serverProps} />);

        expect(screen.getByText('222.00')).toBeInTheDocument();
        expect(screen.getByText('333.00')).toBeInTheDocument();
        expect(screen.getByText('444.00')).toBeInTheDocument();
        expect(screen.getByText('ORD-009')).toBeInTheDocument();
    });

    afterEach(async () => {
        await i18n.changeLanguage('en');
    });

    it('renders the revenue chart from revenueByPeriod props', () => {
        render(<ReportsIndex {...serverProps} />);

        expect(screen.getByText('Revenue and orders')).toBeInTheDocument();
    });

    it('renders translated date-range labels in English', async () => {
        render(<ReportsIndex {...serverProps} />);

        const trigger = screen.getByRole('button', { name: 'Date range' });
        expect(trigger).toHaveTextContent('Today');
        fireEvent.keyDown(trigger, { key: 'Enter' });

        expect(await screen.findByRole('menuitem', { name: 'Today' })).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: 'Last 7 days' })).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: 'Last 30 days' })).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: 'Custom range' })).toBeInTheDocument();
    });

    it('renders translated date-range labels in Arabic', async () => {
        await i18n.changeLanguage('ar');
        render(<ReportsIndex {...serverProps} />);

        const trigger = screen.getByRole('button', { name: 'نطاق التاريخ' });
        expect(trigger).toHaveTextContent('اليوم');
        fireEvent.keyDown(trigger, { key: 'Enter' });

        expect(await screen.findByRole('menuitem', { name: 'اليوم' })).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: 'آخر 7 أيام' })).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: 'آخر 30 يومًا' })).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: 'نطاق مخصص' })).toBeInTheDocument();
    });
});
