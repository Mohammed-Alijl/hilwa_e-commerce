import { act, renderHook } from '@testing-library/react';
import { router } from '@inertiajs/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useTableQuery } from './use-table-query';

vi.mock('@inertiajs/react', () => ({
    router: { get: vi.fn() },
    usePage: () => ({ url: '/admin/orders?page=2&status=pending&sort=total' }),
}));

describe('useTableQuery', () => {
    beforeEach(() => {
        vi.mocked(router.get).mockClear();
    });

    it('resets the page to 1 and keeps the other params when a filter changes', () => {
        const { result } = renderHook(() => useTableQuery());

        expect(result.current.params).toEqual({ page: '2', status: 'pending', sort: 'total' });

        act(() => {
            result.current.setParam('search', 'hilwa');
        });

        expect(router.get).toHaveBeenCalledWith(
            '/admin/orders',
            { page: '1', status: 'pending', sort: 'total', search: 'hilwa' },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    });
});
