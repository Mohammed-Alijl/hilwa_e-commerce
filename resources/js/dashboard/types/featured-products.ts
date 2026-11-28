/** A featured product row shown in the index table. */
export type FeaturedProductRow = {
    id: number;
    productId: number;
    productName: string;
    startAt: string;
    endAt: string;
    displayOrder: number;
    status: boolean;
};

/** Props for the featured products index page. */
export type FeaturedProductsIndexProps = {
    featuredProducts: FeaturedProductRow[];
};

/** Featured product form data (create/edit). */
export type FeaturedProductFormData = {
    productId: number;
    startAt: string;
    endAt: string;
    displayOrder: number;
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
