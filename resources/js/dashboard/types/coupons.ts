/** A coupon (product discount) row shown in the coupons index table. */
export type CouponRow = {
    id: number;
    productId: number;
    productName: string;
    startDate: string;
    endDate: string;
    discountType: 'fixed' | 'percent';
    discountValue: number;
};

/** A coupon detail shown on the show page. */
export type CouponDetail = CouponRow & {
    createdAt: string | null;
    updatedAt: string | null;
};

/** Coupon form data (create/edit). */
export type CouponFormData = {
    productId: number;
    startDate: string;
    endDate: string;
    discountType: 'fixed' | 'percent';
    discountValue: number;
};

/** Props for the coupons index page. */
export type CouponsIndexProps = {
    coupons: CouponRow[];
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
