import type {
    OrderDetail,
    OrderPerson,
    OrderStatus,
    OrderSummary,
    Paginated,
    PaymentStatus,
} from '@/types/models';

/** Normalized, validated query-string state returned by the orders index. */
export type OrderFilters = {
    status: OrderStatus | '';
    payment_status: PaymentStatus | '';
    driver_id: number | null;
    from: string;
    to: string;
    search: string;
    per_page: number;
    page: number;
};

/** Active product lookup; never a full product model. */
export type OrderProductOption = {
    id: number;
    name: string;
    sku: string;
    price: string;
};

/** Props supplied by the order index endpoint. */
export type OrdersIndexProps = {
    orders: Paginated<OrderSummary>;
    filters: OrderFilters;
    statuses: OrderStatus[];
    payments: PaymentStatus[];
    drivers: OrderPerson[];
};

/** Form lookups shared by the create and edit endpoints. */
export type OrderFormProps = {
    customers: OrderPerson[];
    drivers: OrderPerson[];
    products: OrderProductOption[];
    payments: PaymentStatus[];
    order?: OrderDetail;
};

/** Allowed order mutation fields; totals and product snapshots are server-owned. */
export type OrderFormData = {
    customer_id: number | null;
    driver_id: number | null;
    payment_status: PaymentStatus;
    delivery_fee: string;
    discount_total: string;
    notes: string;
    items: { product_id: number | null; quantity: number; unit_price: string }[];
};

/** Whitelisted order detail data and server-approved lifecycle actions. */
export type OrderShowProps = {
    order: OrderDetail;
    drivers: OrderPerson[];
    available_statuses: OrderStatus[];
};
