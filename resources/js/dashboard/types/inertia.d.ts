export type AdminUser = {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    /** Absolute URL to the admin photo, or null when none is stored. */
    image: string | null;
    role: string | null;
};

/** Shared Inertia props: see `app/Http/Middleware/HandleInertiaRequests.php`. */
export type SharedData = {
    auth: {
        admin: AdminUser | null;
        permissions: string[];
    };
    locale: string;
    locales: Record<string, string>;
    flash: {
        success: string | null;
        error: string | null;
    };
    appName: string;
    currency: string;
    timezone: string;
};

declare module '@inertiajs/core' {
    interface PageProps extends SharedData {}
}

export {};
