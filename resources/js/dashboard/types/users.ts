/** A user row shown in the index table. */
export type UserRow = {
    id: number;
    name: string;
    email: string;
    mobileNumber: string;
    type: string;
    status: number;
    image: string | null;
    role: string | null;
};

/** User form data (create/edit). */
export type UserFormData = {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    rolesName: string;
    pic: File | null;
    code: string;
    mobileNumber: string;
    cityId: number;
    address: string;
    limitState: boolean;
};

/** Props for the users index page. */
export type UsersIndexProps = {
    users: UserRow[];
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
