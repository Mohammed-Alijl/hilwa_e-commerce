/** Status values shared with the PHP string-backed enums (Phase 3). */
export type OrderStatus =
    | 'pending'
    | 'confirmed'
    | 'assigned'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled'
    | 'returned';

export type PaymentStatus = 'unpaid' | 'cash_on_delivery' | 'online_paid' | 'refunded';

export type ReturnStatus = 'pending' | 'approved' | 'rejected' | 'completed';

/** Whitelisted customer or driver option used by order pages. */
export type OrderPerson = {
    id: number;
    name: string;
};

/** Whitelisted row from the server-side orders paginator. */
export type OrderSummary = {
    id: number;
    order_number: string;
    customer: OrderPerson;
    driver: OrderPerson | null;
    status: OrderStatus;
    payment_status: PaymentStatus;
    total: string;
    placed_at: string;
};

/** Stored product snapshot, independent of the current product's name and price. */
export type OrderItem = {
    id: number;
    product_id: number | null;
    product_name: string;
    sku: string;
    unit_price: string;
    quantity: number;
    line_total: string;
};

/** Whitelisted detail/edit record; decimal money stays a string. */
export type OrderDetail = OrderSummary & {
    customer_id: number;
    driver_id: number | null;
    subtotal: string;
    delivery_fee: string;
    discount_total: string;
    delivered_at: string | null;
    cash_collected_at: string | null;
    notes: string | null;
    items: OrderItem[];
};
export type { Paginated, PaginatedLink } from '@/types/pagination';
