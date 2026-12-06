import type { Paginated } from '@/types/models';

export type PermissionOption = { id: number; name: string };
export type GroupedPermissions = Record<string, PermissionOption[]>;

export type RoleRow = {
    id: number;
    name: string;
    guard_name: string;
    permissions_count: number;
    permissions: string[];
};

export type RoleFilters = {
    search: string;
    per_page: number;
    page: number;
};

export type RolesIndexProps = {
    roles: Paginated<RoleRow>;
    filters: RoleFilters;
    groupedPermissions: GroupedPermissions;
};

export type RoleFormData = {
    name: string;
    permissions: string[];
};

export type RolesFormProps = {
    groupedPermissions: GroupedPermissions;
    role?: RoleRow;
};

export type RolesShowProps = {
    role: RoleRow;
    groupedPermissions: GroupedPermissions;
};
