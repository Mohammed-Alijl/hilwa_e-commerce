import type { Paginated } from '@/types/models';

/** Row shape shared by the attribute index table. */
export type AttributeSummary = {
    id: number;
    name: string;
    display_order: number;
    frontend_type: string;
    status: boolean;
};

/** Normalized query-string state returned by the attributes index. */
export type AttributeFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props supplied by the attribute index endpoint. */
export type AttributesIndexProps = {
    attributes: Paginated<AttributeRow>;
    filters: AttributeFilters;
};

/** Full attribute payload used by the show and edit pages. */
export type AttributeDetail = AttributeSummary & {
    name_translations: Record<string, string>;
};

/** Attribute value used by the show page and the list modal. */
export type AttributeValueSummary = {
    id: number;
    name: string;
    frontend_type_value: string;
};

/** Index row: summary plus the translations and values the view modal needs. */
export type AttributeRow = AttributeDetail & {
    values: AttributeValueSummary[];
};

/** Language option for the attribute name translation select. */
export type AttributeLanguage = {
    id: number;
    code: string;
    name: string;
};

/** Props shared by the attribute create and edit forms. */
export type AttributeFormProps = {
    attribute: AttributeDetail | null;
    languages: AttributeLanguage[];
};

/** Fields named exactly like the AttributeRequest rules. */
export type AttributeFormData = {
    name: string;
    language_id: number | null;
    display_order: string;
    frontend_type: string;
    status: boolean;
};
