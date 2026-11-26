/** An address row shown in the index table. */
export type AddressRow = {
    id: number;
    address_one: string;
    address_two: string;
    street: string;
    district: string;
    city_id: number;
    city_name: string;
    address_type_id: number;
    postal_code: string;
    latitude: string;
    longitude: string;
    status: boolean;
    is_default: boolean;
    use_for: string;
    customer_id: number;
};

/** Props for the addresses index page. */
export type AddressesIndexProps = {
    addresses: AddressRow[];
};

/** Props for the addresses show page. */
export type AddressesShowProps = {
    address: AddressRow;
};
