import type { Paginated } from '@/types/models';

/** Row shape shared by the unit index table. */
export type UnitSummary = {
    id: number;
    name: string;
    name_translations: Record<string, string>;
};

/** Full unit payload used by the show and edit pages. */
export type UnitDetail = UnitSummary;

/** Language option for the unit name translation select. */
export type UnitLanguage = {
    id: number;
    code: string;
    name: string;
};

/** Server-owned list state stored in the query string. */
export type UnitFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props for the units index page. */
export type UnitsIndexProps = {
    units: Paginated<UnitSummary>;
    filters: UnitFilters;
};

/** Props shared by the unit create and edit forms. */
export type UnitFormProps = {
    unit: UnitDetail | null;
    languages: UnitLanguage[];
};

/** Fields named exactly like the Unit StoreRequest / UpdateRequest rules. */
export type UnitFormData = {
    id: number | null;
    language_id: number | null;
    name: string;
};
