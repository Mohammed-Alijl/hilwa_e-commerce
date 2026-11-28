import type { ReturnStatus } from '@/types/models';

/** A return request row shown in the index table. */
export type ReturnRequestRow = {
    id: number;
    orderId: number;
    orderNumber: string;
    customerName: string | null;
    reason: string;
    status: ReturnStatus;
    requestedAt: string | null;
    resolvedAt: string | null;
};

/** Props for the return requests index page. */
export type ReturnRequestsIndexProps = {
    returnRequests: ReturnRequestRow[];
};

/** Return request form data (create/edit). */
export type ReturnRequestFormData = {
    orderId: number;
    reason: string;
    status: ReturnStatus;
};

/** Props for the return requests create/edit forms. */
export type ReturnRequestsFormProps = {
    orders: { id: number; orderNumber: string }[];
    returnRequest?: ReturnRequestRow;
};

/** Props for the return requests show page. */
export type ReturnRequestsShowProps = {
    returnRequest: ReturnRequestRow;
};
