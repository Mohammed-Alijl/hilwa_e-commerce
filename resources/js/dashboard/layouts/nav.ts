import {
    BarChart3,
    LayoutDashboard,
    LayoutGrid,
    Mail,
    Megaphone,
    MessageCircle,
    MoreHorizontal,
    Package,
    ShoppingBag,
    Settings,
    SlidersHorizontal,
    Star,
    Truck,
    UserPlus,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type NavItem = {
    labelKey: string;
    icon?: LucideIcon;
    route?: string;
    permission?: string;
    enabled: boolean;
    children?: NavItem[];
};

/** The Figma navigation tree; `enabled` marks items whose route exists in this phase. */
export const navItems: NavItem[] = [
    {
        labelKey: 'nav.dashboard',
        icon: LayoutDashboard,
        route: 'dashboard',
        permission: 'view_dashboard',
        enabled: true,
    },
    {
        labelKey: 'nav.orders',
        icon: ShoppingBag,
        route: 'orders.index',
        permission: 'view_order',
        enabled: true,
    },
    {
        labelKey: 'nav.customers',
        icon: Users,
        route: 'customers.index',
        permission: 'view_customer',
        enabled: true,
    },
    {
        labelKey: 'nav.drivers',
        icon: Truck,
        route: 'drivers.index',
        permission: 'view_driver',
        enabled: true,
    },
    {
        labelKey: 'nav.reports',
        icon: BarChart3,
        route: 'reports.index',
        permission: 'view_report',
        enabled: true,
        children: [
            { labelKey: 'nav.customersLocation', enabled: false },
            {
                labelKey: 'nav.driverReports',
                enabled: true,
                children: [
                    { labelKey: 'nav.activeDrivers', enabled: false },
                    { labelKey: 'nav.driversStatus', enabled: false },
                    { labelKey: 'nav.assignDriverOrder', enabled: false },
                ],
            },
            {
                labelKey: 'nav.finance',
                enabled: true,
                children: [{ labelKey: 'nav.cashOnHand', enabled: false }],
            },
            {
                labelKey: 'nav.marketing',
                enabled: true,
                children: [
                    { labelKey: 'nav.abandonedCart', enabled: false },
                    { labelKey: 'nav.campaignsSummary', enabled: false },
                    { labelKey: 'nav.couponReport', enabled: false },
                    { labelKey: 'nav.pointsReport', enabled: false },
                    {
                        labelKey: 'nav.featured',
                        route: 'featured-products.index',
                        permission: 'view_marketing',
                        enabled: true,
                    },
                ],
            },
            {
                labelKey: 'nav.sales',
                enabled: true,
                children: [
                    { labelKey: 'nav.salesReport', enabled: false },
                    { labelKey: 'nav.driverDailySummary', enabled: false },
                    { labelKey: 'nav.purchasedProducts', enabled: false },
                    { labelKey: 'nav.salesByHour', enabled: false },
                    { labelKey: 'nav.salesReturn', enabled: false },
                    { labelKey: 'nav.topCustomerSales', enabled: false },
                    { labelKey: 'nav.oneTimeCustomer', enabled: false },
                    { labelKey: 'nav.productsStockLevel', enabled: false },
                ],
            },
            {
                labelKey: 'nav.reportsOthers',
                enabled: true,
                children: [
                    { labelKey: 'nav.giftCardUsage', enabled: false },
                    { labelKey: 'nav.reportsTimeslots', enabled: false },
                ],
            },
        ],
    },
    {
        labelKey: 'nav.contactRequest',
        icon: Mail,
        permission: 'view_contact-request',
        enabled: false,
    },
    {
        labelKey: 'nav.driverRating',
        icon: Star,
        enabled: false,
    },
    {
        labelKey: 'nav.categories',
        icon: LayoutGrid,
        route: 'categories.index',
        permission: 'view_category',
        enabled: true,
    },
    {
        labelKey: 'nav.products',
        icon: Package,
        route: 'products.index',
        permission: 'view_product',
        enabled: true,
    },
    {
        labelKey: 'nav.attribute',
        icon: SlidersHorizontal,
        route: 'attributes.index',
        permission: 'view_attribute',
        enabled: true,
    },
    {
        labelKey: 'nav.comments',
        icon: MessageCircle,
        permission: 'view_comment',
        enabled: false,
    },
    {
        labelKey: 'nav.preSales',
        icon: UserPlus,
        enabled: true,
        children: [
            {
                labelKey: 'nav.preSalesCustomers',
                permission: 'view_pre-sales-customer',
                enabled: false,
            },
        ],
    },
    {
        labelKey: 'nav.marketing',
        icon: Megaphone,
        enabled: true,
        children: [
            { labelKey: 'nav.advertisement', permission: 'view_advertisement', enabled: false },
            { labelKey: 'nav.marketingCampaigns', permission: 'view_marketing', enabled: false },
            { labelKey: 'nav.giftVouchers', enabled: false },
            {
                labelKey: 'nav.coupons',
                route: 'coupons.index',
                permission: 'view_coupon',
                enabled: true,
            },
            { labelKey: 'nav.rewards', permission: 'view_reward', enabled: false },
            { labelKey: 'nav.notifications', enabled: false },
        ],
    },
    {
        labelKey: 'nav.definitions',
        icon: Settings,
        enabled: true,
        children: [
            { labelKey: 'nav.users', route: 'users.index', permission: 'view_user', enabled: true },
            { labelKey: 'nav.roles', route: 'roles.index', permission: 'view_role', enabled: true },
            {
                labelKey: 'nav.timeslots',
                route: 'timeslots.index',
                permission: 'view_timeslot',
                enabled: true,
            },
            { labelKey: 'nav.units', route: 'units.index', permission: 'view_unit', enabled: true },
            {
                labelKey: 'nav.stores',
                route: 'stores.index',
                permission: 'view_store',
                enabled: true,
            },
            {
                labelKey: 'nav.locationManagement',
                enabled: true,
                children: [
                    {
                        labelKey: 'nav.cities',
                        route: 'cities.index',
                        permission: 'view_city',
                        enabled: true,
                    },
                    {
                        labelKey: 'nav.zones',
                        route: 'zones.index',
                        permission: 'view_zone',
                        enabled: true,
                    },
                ],
            },
        ],
    },
    {
        labelKey: 'nav.system',
        icon: Settings,
        enabled: true,
        children: [
            {
                labelKey: 'nav.settings',
                route: 'settings.index',
                permission: 'view_setting',
                enabled: true,
            },
            { labelKey: 'nav.logs', permission: 'view_log', enabled: false },
            { labelKey: 'nav.pages', permission: 'view_cms-page', enabled: false },
        ],
    },
    {
        labelKey: 'nav.others',
        icon: MoreHorizontal,
        enabled: true,
        children: [
            {
                labelKey: 'nav.paymentServices',
                permission: 'view_payment-services',
                enabled: false,
            },
            {
                labelKey: 'nav.returnProducts',
                route: 'return-requests.index',
                permission: 'view_return',
                enabled: true,
            },
            { labelKey: 'nav.holidays', permission: 'view_holiday', enabled: false },
        ],
    },
];

/** Drops disabled and unpermitted items, then drops groups whose children all went away. */
export function visibleNavItems(
    items: NavItem[],
    can: (permission?: string) => boolean,
): NavItem[] {
    return items.flatMap((item) => {
        if (!item.enabled || !can(item.permission)) {
            return [];
        }

        if (!item.children) {
            return [item];
        }

        const children = visibleNavItems(item.children, can);

        return children.length > 0 ? [{ ...item, children }] : [];
    });
}

function leaves(items: NavItem[]): NavItem[] {
    return items.flatMap((item) => {
        const childLeaves = item.children ? leaves(item.children) : [];
        return item.route ? [item, ...childLeaves] : childLeaves;
    });
}

/** First reachable destination under a group, used by the icon-only rail. */
export function firstLeafRoute(item: NavItem): string | undefined {
    return leaves(item.children ?? [item]).find((leaf) => leaf.route)?.route;
}

/** True when the item itself is, or owns, the active route. */
export function containsRoute(item: NavItem, activeRoute?: string): boolean {
    if (!activeRoute) {
        return false;
    }

    return leaves([item]).some((leaf) => leaf.route === activeRoute);
}

/**
 * The route name whose URL best matches the current page. Longest match wins, so the
 * dashboard (`/admin`) does not stay active on `/admin/customers`.
 */
export function activeNavRoute(items: NavItem[], url: string): string | undefined {
    const path = new URL(url, 'http://localhost').pathname;
    const matches = leaves(items).flatMap((leaf) => {
        if (!leaf.route) {
            return [];
        }

        const target = new URL(route(leaf.route), 'http://localhost').pathname;

        return path === target || (leaf.route !== 'dashboard' && path.startsWith(`${target}/`))
            ? [{ name: leaf.route, target }]
            : [];
    });

    return matches.sort((a, b) => b.target.length - a.target.length)[0]?.name;
}
