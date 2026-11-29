/** Row shape shared by the category index table and parent select. */
export type CategorySummary = {
    id: number;
    name: string;
    display_order: number;
    color_code: string;
    status: boolean;
    image_url: string | null;
    parent_category_id: number | null;
};

/** Full category payload used by the show and edit pages. */
export type CategoryDetail = CategorySummary & {
    name_translations: Record<string, string>;
};

/** Language option for the category name translation select. */
export type CategoryLanguage = {
    id: number;
    code: string;
    name: string;
};

/** Props shared by the category create and edit forms. */
export type CategoryFormProps = {
    category: CategoryDetail | null;
    categories: CategorySummary[];
    languages: CategoryLanguage[];
    parent_category_id?: number;
};

/** Fields named exactly like the CategoryRequest rules. */
export type CategoryFormData = {
    name: string;
    language_id: number | null;
    display_order: string;
    color_code: string;
    status: boolean;
    parent_category_id: number | null;
    image: File | null;
};
