/** A zone row shown in the index table. */
export type ZoneRow = {
    id: number;
    name: string;
    city_id: number;
    city_name: string;
    store_id: number;
    store_name: string;
    status: boolean;
    postal_codes: string;
};

/** Zone form data (create/edit). */
export type ZoneFormData = {
    name: string;
    city_id: number;
    store_id: number;
    status: boolean;
    postal_codes: string;
};

/** Props for the zones index page. */
export type ZonesIndexProps = {
    zones: ZoneRow[];
};

/** Props for the zones create/edit forms. */
export type ZonesFormProps = {
    stores: { id: number; name: string }[];
    states: { id: number; name: string }[];
    zone?: ZoneRow;
};

/** Props for the zones show page. */
export type ZonesShowProps = {
    zone: ZoneRow;
};
