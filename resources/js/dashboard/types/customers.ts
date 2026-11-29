/** Row shape shared by the customer index table. */
export type CustomerSummary = {
    id: number;
    name: string;
    email: string;
    mobile_number: string;
    status: boolean;
    image_url: string | null;
};

/** Full customer payload used by the show and edit pages. */
export type CustomerDetail = CustomerSummary & {
    addresses: CustomerAddressSummary[];
};

/** Customer address summary used by the show page. */
export type CustomerAddressSummary = {
    id: number;
    latitude: number;
    longitude: number;
    district: string;
    street: string;
    address_one: string;
    postal_code: string;
    is_default: boolean;
    address_type_id: number;
    use_for: string;
    status: boolean;
};

/** State lookup option for the customer form. */
export type CustomerState = {
    id: number;
    name: string;
};

/** Address type lookup option for the customer form. */
export type CustomerAddressType = {
    id: number;
    name: string;
};

/** Props shared by the customer create and edit forms. */
export type CustomerFormProps = {
    customer: CustomerDetail | null;
    states: CustomerState[];
    address_types: CustomerAddressType[];
};

/** Fields named exactly like the Customer StoreRequest / UpdateRequest rules. */
export type CustomerFormData = {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    mobile_number: string;
    latitude: number[];
    longitude: number[];
    is_default: boolean[];
    address_type: number[];
    use_for: string[];
    status: boolean[];
    address_two: string[];
    image: File | null;
};
