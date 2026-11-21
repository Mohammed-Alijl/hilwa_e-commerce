import { usePage } from '@inertiajs/react';

export type Permissions = {
    permissions: string[];
    can: (permission?: string) => boolean;
};

/** Permission names from the shared Inertia props plus a `can()` check for nav and buttons. */
export function usePermissions(): Permissions {
    const permissions = usePage().props.auth?.permissions ?? [];

    return {
        permissions,
        can: (permission) => !permission || permissions.includes(permission),
    };
}
