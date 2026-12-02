import { router } from '@inertiajs/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { activeNavRoute, type NavItem, navItems, visibleNavItems } from './nav';
import { Sidebar } from './parts/Sidebar';

const inertia = vi.hoisted(() => ({
    url: '/admin',
    permissions: [] as string[],
}));

vi.mock('@inertiajs/react', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@inertiajs/react')>()),
    usePage: () => ({
        url: inertia.url,
        props: { auth: { admin: null, permissions: inertia.permissions } },
    }),
}));

const routeMap: Record<string, string> = {
    dashboard: '/admin',
    'orders.index': '/admin/orders',
    'customers.index': '/admin/customers',
    'products.index': '/admin/products',
    'reports.index': '/admin/reports',
    'attributes.index': '/admin/attributes',
    'users.index': '/admin/users',
    'settings.index': '/admin/settings',
};

beforeAll(() => {
    vi.stubGlobal('route', (name: string) => routeMap[name] ?? `/missing/${name}`);
});

afterAll(() => {
    vi.unstubAllGlobals();
});

beforeEach(() => {
    inertia.url = '/admin';
    inertia.permissions = [
        'view_dashboard',
        'view_customer',
        'view_product',
        'view_attribute',
        'view_user',
        'view_setting',
    ];
});

describe('visibleNavItems', () => {
    it('keeps permitted enabled items and drops groups left empty', () => {
        const can = (permission?: string) => permission !== 'view_customer';
        const items: NavItem[] = [
            { labelKey: 'nav.customers', enabled: true },
            { labelKey: 'nav.products', enabled: true, permission: 'view_customer' },
            { labelKey: 'nav.orders', enabled: false },
            {
                labelKey: 'nav.reports',
                enabled: true,
                children: [{ labelKey: 'nav.sales', enabled: true, permission: 'view_customer' }],
            },
        ];

        expect(visibleNavItems(items, can).map((item) => item.labelKey)).toEqual(['nav.customers']);
    });

    it('keeps a routed item without visible children and leaves marketing in its own top-level group', () => {
        const items = visibleNavItems(navItems, () => true);
        const reports = items.find((item) => item.labelKey === 'nav.reports');
        const marketing = items.find((item) => item.labelKey === 'nav.marketing');

        expect(reports?.route).toBe('reports.index');
        expect(reports?.children).toBeUndefined();
        expect(marketing?.children?.map((child) => child.labelKey)).toContain('nav.featured');
    });
});

describe('activeNavRoute', () => {
    it('picks the longest matching route so the dashboard does not shadow child pages', () => {
        expect(activeNavRoute(navItems, '/admin')).toBe('dashboard');
        expect(activeNavRoute(navItems, '/admin/orders?page=2')).toBe('orders.index');
        expect(activeNavRoute(navItems, '/admin/customers?page=2')).toBe('customers.index');
        expect(activeNavRoute(navItems, '/admin/products/5/edit')).toBe('products.index');
        expect(activeNavRoute(navItems, '/admin/reports')).toBe('reports.index');
    });

    it('does not mark the dashboard or a similarly named path as active', () => {
        expect(activeNavRoute(navItems, '/admin/customers-archive')).toBeUndefined();
        expect(activeNavRoute(navItems, '/admin/preview')).toBeUndefined();
    });
});

describe('Sidebar', () => {
    it('marks the current page and hides unpermitted and disabled items', () => {
        inertia.url = '/admin/customers';
        inertia.permissions = ['view_customer'];

        render(<Sidebar />);

        expect(screen.getByRole('link', { name: 'Customers' })).toHaveAttribute(
            'aria-current',
            'page',
        );
        expect(screen.queryByRole('link', { name: 'Products' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument();
        expect(screen.queryByText('Orders')).not.toBeInTheDocument();
    });

    it('expands and collapses a group', () => {
        render(<Sidebar />);

        const group = screen.getByRole('button', { name: 'Definitions' });

        expect(group).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument();

        fireEvent.click(group);

        expect(group).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument();

        fireEvent.click(group);

        expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument();
    });

    it('opens the group that holds the current page', () => {
        inertia.url = '/admin/users';

        render(<Sidebar />);

        expect(screen.getByRole('link', { name: 'Users' })).toHaveAttribute('aria-current', 'page');
    });

    it('opens the current group when a persistent sidebar receives a new URL', () => {
        const { rerender } = render(<Sidebar />);

        inertia.url = '/admin/users';
        rerender(<Sidebar />);

        expect(screen.getByRole('link', { name: 'Users' })).toHaveAttribute('aria-current', 'page');
    });

    it('keeps collapsed links labelled and closes navigation after following a link', () => {
        const visit = vi.spyOn(router, 'visit').mockImplementation(() => undefined);
        const onNavigate = vi.fn();
        render(<Sidebar collapsed onNavigate={onNavigate} />);

        const link = screen.getByRole('link', { name: 'Customers' });
        expect(link).toHaveAttribute('href', '/admin/customers');
        fireEvent.click(link);

        expect(onNavigate).toHaveBeenCalledOnce();
        expect(visit).toHaveBeenCalledWith('/admin/customers', expect.anything());
        visit.mockRestore();
    });
});
