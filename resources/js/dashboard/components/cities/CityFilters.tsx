import { useTranslation } from 'react-i18next';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, type SelectOption } from '@/components/ui/select';
import { useTableQuery } from '@/hooks/use-table-query';
import type { CityFilters as CityFilterValues } from '@/types/cities';

export type CityFiltersProps = { filters: CityFilterValues };

/** Server-driven search and page-size controls for the cities list. */
export function CityFilters({ filters }: CityFiltersProps) {
    const { t } = useTranslation();
    const { setParam } = useTableQuery();
    const pageSizeOptions: SelectOption[] = [15, 30, 50, 100].map((count) => ({
        value: String(count),
        label: t('cities.index.filters.rowsOption', { count }),
    }));

    function submitSearch(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const value = String(formData.get('search') ?? '').trim();
        setParam('search', value || undefined);
    }

    return (
        <div className="flex flex-col gap-4 rounded-xl border border-subtle bg-surface p-4 sm:flex-row sm:items-end">
            <form className="flex flex-1 items-end gap-2" onSubmit={submitSearch}>
                <div className="min-w-0 flex-1">
                    <label
                        htmlFor="city-search"
                        className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                        {t('cities.index.filters.search')}
                    </label>
                    <Input
                        id="city-search"
                        name="search"
                        type="search"
                        defaultValue={filters.search}
                        placeholder={t('cities.index.filters.searchPlaceholder')}
                    />
                </div>
                <Button type="submit" variant="outline">
                    {t('cities.index.filters.apply')}
                </Button>
            </form>
            <div className="sm:w-40">
                <label
                    htmlFor="cities-per-page"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                    {t('cities.index.filters.rows')}
                </label>
                <Select
                    id="cities-per-page"
                    aria-label={t('cities.index.filters.rows')}
                    value={String(filters.per_page)}
                    options={pageSizeOptions}
                    placeholder={t('cities.index.filters.rowsOption', { count: 15 })}
                    onValueChange={(value) => setParam('per_page', value)}
                />
            </div>
        </div>
    );
}
