/** A role row shown in the index table. */
export type RoleRow = {
    id: number;
    name: string;
    guardName: string;
    permissions: string[];
};

/** Role form data (create/edit). */
export type RoleFormData = {
    name: string;
    permission: string[];
};

/** Props for the roles index page. */
export type RolesIndexProps = {
    roles: RoleRow[];
};

/** Props for the roles create/edit forms. */
export type RolesFormProps = {
    permissions: { id: number; name: string; guardName: string }[];
    methods: string[];
    models: string[];
    role?: RoleRow;
};

/** Props for the roles show page. */
export type RolesShowProps = {
    role: RoleRow;
    methods: string[];
    models: string[];
};
