import type { Paginated } from '@/types/models';

/** A featured product row shown in the index table. */
export type FeaturedProductRow = {
    id: number;
    product_id: number;
    product_name: string;
    start_at: string;
    end_at: string;
    display_order: number;
    status: boolean;
};

/** Server-owned list state stored in the query string. */
export type FeaturedProductFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props for the featured products index page. */
export type FeaturedProductsIndexProps = {
    featuredProducts: Paginated<FeaturedProductRow>;
    filters: FeaturedProductFilters;
};

/** Featured product form data (create/edit), named like the FormRequest rules. */
export type FeaturedProductFormData = {
    product_id: number | null;
    start_at: string;
    end_at: string;
    display_order: number;
    status: boolean;
};

/** Props for the featured products create/edit forms. */
export type FeaturedProductsFormProps = {
    products: { id: number; name: string }[];
    featuredProduct?: FeaturedProductRow;
};

/** Props for the featured products show page. */
export type FeaturedProductsShowProps = {
    featuredProduct: FeaturedProductRow;
};
