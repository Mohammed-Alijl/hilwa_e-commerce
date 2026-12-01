import type { Paginated } from '@/types/models';

/** Row shape shared by the driver index table. */
export type DriverSummary = {
    id: number;
    name: string;
    email: string;
    mobile_number: string;
    status: boolean;
    image_url: string | null;
    zone_id: number | null;
    zone_name: string;
    city_name: string;
    state_name: string;
};

/** Full driver payload used by the show and edit pages. */
export type DriverDetail = DriverSummary & {
    address: string;
};

/** Normalized query-string state returned by the drivers index. */
export type DriverFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props supplied by the driver index endpoint. */
export type DriversIndexProps = {
    drivers: Paginated<DriverDetail>;
    filters: DriverFilters;
};

/** State lookup option for the driver form. */
export type DriverState = {
    id: number;
    name: string;
};

/** Zone lookup option for the driver assignment select. */
export type DriverZone = {
    id: number;
    name: string;
};

/** Props shared by the driver create and edit forms. */
export type DriverFormProps = {
    driver?: DriverDetail | null;
    states?: DriverState[];
    zones: DriverZone[];
};

/** Fields named exactly like the Driver StoreRequest / UpdateRequest rules. */
export type DriverFormData = {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    'confirm-password': string;
    mobile_number: string;
    zone_id: number | null;
    address: string;
    status: boolean;
    image: File | null;
};
