import type { Paginated, ReturnStatus } from '@/types/models';

export type ReturnRequestRow = {
    id: number;
    order_id: number;
    order_number: string | null;
    customer_name: string | null;
    reason: string;
    status: ReturnStatus;
    requested_at: string | null;
    resolved_at: string | null;
};

export type ReturnRequestFilters = {
    search: string;
    status: string;
    per_page: number;
    page: number;
};

export type ReturnRequestsIndexProps = {
    returnRequests: Paginated<ReturnRequestRow>;
    filters: ReturnRequestFilters;
};

export type OrderOption = { id: number; order_number: string | null };

export type ReturnRequestFormData = {
    order_id: number | '';
    reason: string;
    status: ReturnStatus;
};

export type ReturnRequestsFormProps = {
    orders: OrderOption[];
    returnRequest?: ReturnRequestRow;
};

export type ReturnRequestsShowProps = {
    returnRequest: ReturnRequestRow;
};
