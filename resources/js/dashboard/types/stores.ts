import type { Paginated } from '@/types/models';

/** Row shape shared by the store index table. */
export type StoreSummary = {
    id: number;
    name: string;
    email: string;
    mobile_number: string;
    open_time: string;
    close_time: string;
    zip_code: string;
    status: boolean;
    city_id: number;
};

/** Full store payload used by the show and edit pages. */
export type StoreDetail = StoreSummary & {
    name_translations: Record<string, string>;
    latitude: number;
    longitude: number;
    address: string;
};

/** Language option for the store name translation select. */
export type StoreLanguage = {
    id: number;
    code: string;
    name: string;
};

/** State lookup option for the store city select. */
export type StoreState = {
    id: number;
    name: string;
};

/** Server-owned list state stored in the query string. */
export type StoreFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props for the stores index page. */
export type StoresIndexProps = {
    stores: Paginated<StoreSummary>;
    filters: StoreFilters;
};

/** Props shared by the store create and edit forms. */
export type StoreFormProps = {
    store: StoreDetail | null;
    languages: StoreLanguage[];
    states: StoreState[];
};

/** Fields named exactly like the StoreRequest rules. */
export type StoreFormData = {
    language_id: number | null;
    name: string;
    email: string;
    mobile_number: string;
    open_time: string;
    close_time: string;
    city_id: number | null;
    latitude: string;
    longitude: string;
    zip_code: string;
    status: boolean;
};
