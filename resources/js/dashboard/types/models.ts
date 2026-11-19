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

/** One link in a Laravel paginator's `links` array. */
export type PaginatedLink = {
    url: string | null;
    label: string;
    active: boolean;
};

/** Laravel `LengthAwarePaginator` shape as serialised for Inertia. */
export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginatedLink[];
};
