import { useTranslation } from 'react-i18next';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, type SelectOption } from '@/components/ui/select';
import { useTableQuery } from '@/hooks/use-table-query';
import type { ReturnRequestFilters as FilterValues } from '@/types/return-requests';

type Props = { filters: FilterValues };

/** Search/status/page-size controls for return requests. */
export function ReturnRequestFilters({ filters }: Props) {
    const { t } = useTranslation();
    const { setParam } = useTableQuery();
    const pageSizeOptions: SelectOption[] = [15, 30, 50, 100].map((count) => ({
        value: String(count),
        label: t('returnRequests.index.filters.rowsOption', { count }),
    }));
    const statusOptions: SelectOption[] = [
        { value: '', label: t('returnRequests.index.filters.allStatuses') },
        { value: 'pending', label: t('returnRequests.status.pending') },
        { value: 'approved', label: t('returnRequests.status.approved') },
        { value: 'rejected', label: t('returnRequests.status.rejected') },
        { value: 'completed', label: t('returnRequests.status.completed') },
    ];

    function submitSearch(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const value = String(formData.get('search') ?? '').trim();
        setParam('search', value || undefined);
    }

    return (
        <div className="flex flex-col gap-4 rounded-xl border border-subtle bg-surface p-4 lg:flex-row lg:items-end">
            <form className="flex flex-1 items-end gap-2" onSubmit={submitSearch}>
                <div className="min-w-0 flex-1">
                    <label
                        htmlFor="return-search"
                        className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                        {t('returnRequests.index.filters.search')}
                    </label>
                    <Input
                        id="return-search"
                        name="search"
                        type="search"
                        defaultValue={filters.search}
                        placeholder={t('returnRequests.index.filters.searchPlaceholder')}
                    />
                </div>
                <Button type="submit" variant="outline">
                    {t('returnRequests.index.filters.apply')}
                </Button>
            </form>
            <div className="sm:w-44">
                <label
                    htmlFor="return-status"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                    {t('returnRequests.index.filters.status')}
                </label>
                <Select
                    id="return-status"
                    value={filters.status}
                    options={statusOptions}
                    placeholder={t('returnRequests.index.filters.allStatuses')}
                    onValueChange={(value) => setParam('status', value || undefined)}
                />
            </div>
            <div className="sm:w-40">
                <label
                    htmlFor="return-per-page"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                    {t('returnRequests.index.filters.rows')}
                </label>
                <Select
                    id="return-per-page"
                    aria-label={t('returnRequests.index.filters.rows')}
                    value={String(filters.per_page)}
                    options={pageSizeOptions}
                    placeholder={t('returnRequests.index.filters.rowsOption', { count: 15 })}
                    onValueChange={(value) => setParam('per_page', value)}
                />
            </div>
        </div>
    );
}
