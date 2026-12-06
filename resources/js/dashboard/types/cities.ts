import type { Paginated } from '@/types/models';

/** A city row shown in the index table. */
export type CityRow = {
    id: number;
    name: string;
    state_id: number;
    state_name: string;
};

/** Server-owned list state stored in the query string. */
export type CityFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props for the cities index page. */
export type CitiesIndexProps = {
    cities: Paginated<CityRow>;
    filters: CityFilters;
};

/** City form data (create/edit). */
export type CityFormData = {
    name: string;
    state_id: number;
};

/** Props for the cities create/edit forms. */
export type CitiesFormProps = {
    states: { id: number; name: string }[];
    city?: CityRow;
};

/** Props for the cities show page. */
export type CitiesShowProps = {
    city: CityRow;
};
