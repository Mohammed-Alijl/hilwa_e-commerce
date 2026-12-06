import type { Paginated } from '@/types/models';

/** A user row shown in the index table. */
export type UserRow = {
    id: number;
    name: string;
    first_name: string;
    last_name: string;
    email: string;
    mobile_number: string;
    image: string | null;
    role: string | null;
    code: string;
    city_id: number | null;
    address: string | null;
    limit_state: boolean;
};

/** Server-owned list state stored in the query string. */
export type UserFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props for the users index page. */
export type UsersIndexProps = {
    users: Paginated<UserRow>;
    filters: UserFilters;
};

/** User form data (create/edit), named like the FormRequest rules. */
export type UserFormData = {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    'confirm-password': string;
    roles_name: string;
    pic: File | null;
    code: string;
    mobile_number: string;
    city_id: number | null;
    address: string;
    limit_state: boolean;
};

/** Props for the users create/edit forms. */
export type UsersFormProps = {
    roles: { id: number; name: string }[];
    states: { id: number; name: string }[];
    user?: UserRow;
};

/** Props for the users show page. */
export type UsersShowProps = {
    user: UserRow;
    userRole: string[];
};
