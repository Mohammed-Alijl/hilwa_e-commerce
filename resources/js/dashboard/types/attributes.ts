/** Row shape shared by the attribute index table. */
export type AttributeSummary = {
    id: number;
    name: string;
    display_order: number;
    frontend_type: string;
    status: boolean;
};

/** Full attribute payload used by the show and edit pages. */
export type AttributeDetail = AttributeSummary & {
    name_translations: Record<string, string>;
};

/** Attribute value used by the show page. */
export type AttributeValueSummary = {
    id: number;
    name: string;
    frontend_type_value: string;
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
