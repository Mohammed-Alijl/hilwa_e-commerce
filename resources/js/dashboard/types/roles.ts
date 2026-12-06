import type { Paginated } from '@/types/models';

/** A role row shown in the index table. */
export type RoleRow = {
    id: number;
    name: string;
    guard_name: string;
    permissions: string[];
};

/** Server-owned list state stored in the query string. */
export type RoleFilters = {
    search: string;
    per_page: number;
    page: number;
};

/** Props for the roles index page. */
export type RolesIndexProps = {
    roles: Paginated<RoleRow>;
    filters: RoleFilters;
};

/** Role form data (create/edit). */
export type RoleFormData = {
    name: string;
    permission: string[];
};

/** Props for the roles create/edit forms. */
export type RolesFormProps = {
    permissions: { id: number; name: string; guard_name: string }[];
    role?: RoleRow;
};

/** Props for the roles show page. */
export type RolesShowProps = {
    role: RoleRow;
    methods: string[];
    models: string[];
};
