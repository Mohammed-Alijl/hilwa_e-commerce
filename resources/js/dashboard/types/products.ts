import type { Paginated } from '@/types/models';

/** One lookup row shared by the product form selects. */
export type ProductLookup = {
    id: number;
    name: string;
};

/** Normalized query-string state returned by the products index. */
export type ProductFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props supplied by the product index endpoint. */
export type ProductsIndexProps = {
    products: Paginated<ProductSummary>;
    filters: ProductFilters;
};

/** City lookup with its state so the form can filter without another request. */
export type CityLookup = ProductLookup & {
    state_id: number;
};

/** Attribute lookup with the values the form can attach. */
export type AttributeLookup = ProductLookup & {
    values: ProductLookup[];
};

export type ProductImage = {
    id: number;
    name: string;
    url: string;
};

export type ProductDiscount = {
    id: number;
    discount_type: 'fixed' | 'percent';
    discount_value: number;
    start_date: string;
    end_date: string;
};

export type ProductFeatured = {
    start_date: string;
    end_date: string;
    display_order: number;
    status: boolean;
};

export type ProductVariant = {
    id: number;
    price: number;
    quantity: number;
    image_url: string | null;
    values: ProductLookup[];
};

/** Row shape shared by the index table and lookup lists. */
export type ProductSummary = {
    id: number;
    name: string;
    sku: string;
    price: number;
    special_price: number;
    effective_price: number;
    stock_quantity: number;
    stock_status: string;
    status: boolean;
    weight_in_points: number;
    category: string | null;
    unit: string | null;
    image_url: string | null;
};

/** Full product payload used by the show and edit pages. */
export type ProductDetail = ProductSummary & {
    name_en: string;
    name_ar: string;
    description_en: string;
    description_ar: string;
    min_quantity: number;
    max_quantity: number;
    category_id: number;
    unit_id: number;
    show_customer_app: boolean;
    images: ProductImage[];
    discounts: ProductDiscount[];
    featured: ProductFeatured | null;
    cities: ProductLookup[];
    related_products: ProductLookup[];
    attributes: ProductLookup[];
    options: number[];
    variants: ProductVariant[];
};

export type ProductFormProps = {
    product: ProductDetail | null;
    isComplex: boolean;
    products: ProductLookup[];
    categories: ProductLookup[];
    units: ProductLookup[];
    states: ProductLookup[];
    cities: CityLookup[];
    attributes: AttributeLookup[];
};

/** Fields named exactly like the Product StoreRequest / UpdateRequest rules. */
export type ProductFormData = {
    product_type: 'simple' | 'complex';
    name_en: string;
    name_ar: string;
    description_en: string;
    description_ar: string;
    sku: string;
    weight_in_points: string;
    price: string;
    spacial_price: string;
    min_quantity: string;
    max_quantity: string;
    category_id: number | null;
    unit_id: number | null;
    status: boolean;
    show_customer_app: boolean;
    stock_quantity: string;
    stock_status: string;
    images: File[];
    discount_type: ('fixed' | 'percent')[];
    discount_value: string[];
    discount_date: string[];
    related_products: number[];
    states: number[];
    cities: number[];
    featured_date: string;
    display_order: string;
    featured_status: boolean;
};

/** One generated attribute-value combination rendered as a new variant row. */
export type VariantCombination = {
    key: string;
    names: string[];
    valueIds: number[];
};
