import { router, usePage } from '@inertiajs/react';
import { useCallback, useMemo } from 'react';

export type TableQueryParams = Record<string, string>;

export type TableQuery = {
    /** Current query string as a plain object. */
    params: TableQueryParams;
    setParam: (key: string, value?: string | null) => void;
    setParams: (partial: Record<string, string | null | undefined>) => void;
    /** Set a search value; always resets to page 1. */
    setSearch: (value: string) => void;
    /** Set the pagination page. */
    setPage: (page: number) => void;
    /** Set the number of items per page; resets to page 1. */
    setPerPage: (perPage: number) => void;
    /** Drop every filter and return to the bare list URL. */
    reset: () => void;
};

function parseParams(url: string): TableQueryParams {
    const params: TableQueryParams = {};
    const query = url.split('?')[1] ?? '';

    new URLSearchParams(query).forEach((value, key) => {
        params[key] = value;
    });

    return params;
}

/** List state lives in the query string; every change visits the same page with replace. */
export function useTableQuery(): TableQuery {
    const { url } = usePage();
    // Reset params on fresh page load (no query string) or when URL changes.
    // This ensures filter state doesn't carry over from previous navigation,
    // which was causing "no orders found" on sidebar navigation vs data on refresh.
    const parsed = useMemo(() => {
        if (!url) return {};
        const query = url.split('?')[1] ?? '';
        if (!query) return {};
        return parseParams(url);
    }, [url]);
    const params = parsed;

    const visit = useCallback(
        (next: TableQueryParams) => {
            const base = url.split('?')[0];

            router.get(base, next, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [url],
    );

    const setParams = useCallback(
        (partial: Record<string, string | null | undefined>) => {
            const next = { ...params };
            const changesFilter = Object.keys(partial).some((key) => key !== 'page');

            Object.entries(partial).forEach(([key, value]) => {
                if (value === undefined || value === null || value === '') {
                    delete next[key];
                } else {
                    next[key] = value;
                }
            });

            // A new filter always starts at the first page; paging keeps the filters.
            if (changesFilter) {
                next.page = '1';
            }

            visit(next);
        },
        [params, visit],
    );

    const setParam = useCallback(
        (key: string, value?: string | null) => setParams({ [key]: value }),
        [setParams],
    );

    const reset = useCallback(() => visit({}), [visit]);

    /**
     * Set a search value; always resets to page 1.
     * Search is stored in the URL query string and persists on refresh/sidebar nav.
     */
    const setSearch = useCallback(
        (value: string) => setParams({ search: value, page: '1' }),
        [setParams],
    );

    /**
     * Set the pagination page; resets filters when changing page programmatically.
     */
    const setPage = useCallback(
        (page: number) => setParams({ page: String(page) }),
        [setParams],
    );

    /**
     * Set the number of items per page; resets to page 1 when changing per_page.
     */
    const setPerPage = useCallback(
        (perPage: number) => setParams({ per_page: String(perPage), page: '1' }),
        [setParams],
    );

    return { params, setParam, setParams, setSearch, setPage, setPerPage, reset };
}
