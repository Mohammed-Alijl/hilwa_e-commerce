import type { Paginated } from '@/types/models';

/** Row shape shared by the customer index table and detail views. */
export type CustomerSummary = {
    id: number;
    name: string;
    email: string;
    mobile_number: string;
    status: boolean;
    image_url: string | null;
};

/** Address shape returned by the customer detail payload. */
export type CustomerAddress = {
    id: number;
    latitude: number;
    longitude: number;
    district: string;
    street: string;
    address_one: string;
    address_two: string;
    postal_code: string;
    is_default: boolean;
    address_type_id: number;
    address_type_name: string;
    city_id: number;
    city_name: string;
    state_name: string;
    use_for: string;
    status: boolean;
};

/** Full customer payload used by the index, show, edit and detail modal. */
export type CustomerDetail = CustomerSummary & {
    created_at: string | null;
    addresses: CustomerAddress[];
};

/** Normalized query-string state returned by the customers index. */
export type CustomerFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props supplied by the customer index endpoint. */
export type CustomersIndexProps = {
    customers: Paginated<CustomerDetail>;
    filters: CustomerFilters;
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
    /** Absent on the create endpoint; null when passed explicitly. */
    customer?: CustomerDetail | null;
    states: CustomerState[];
    address_types: CustomerAddressType[];
    country: string;
    use_for_types: string[];
};

/** Customer fields named exactly like the Customer StoreRequest / UpdateRequest rules. */
export type CustomerFormData = {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    'confirm-password': string;
    mobile_number: string;
    pic: File | null;
};
