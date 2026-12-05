import type { Paginated } from '@/types/models';

/** A coupon code for a specific product, shown in the coupons index table. */
export type CouponRow = {
    id: number;
    code: string;
    product_id: number;
    product_name: string;
    start_date: string;
    end_date: string;
    discount_type: 'fixed' | 'percent';
    discount_value: number;
};

/** A coupon detail shown on the show page. */
export type CouponDetail = CouponRow;

/** Fields named exactly like the coupon FormRequest rules. */
export type CouponFormData = {
    code: string;
    product_id: number | null;
    start_date: string;
    end_date: string;
    discount_type: 'fixed' | 'percent';
    discount_value: number;
};

/** Server-owned list state stored in the query string. */
export type CouponFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props for the coupons index page. */
export type CouponsIndexProps = {
    coupons: Paginated<CouponRow>;
    filters: CouponFilters;
};

/** Props for the coupons create/edit forms. */
export type CouponsFormProps = {
    products: { id: number; name: string }[];
    coupon?: CouponDetail;
};

/** Props for the coupons show page. */
export type CouponsShowProps = {
    coupon: CouponDetail;
};
