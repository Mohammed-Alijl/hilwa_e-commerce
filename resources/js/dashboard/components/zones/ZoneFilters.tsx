import { useTranslation } from 'react-i18next';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, type SelectOption } from '@/components/ui/select';
import { useTableQuery } from '@/hooks/use-table-query';
import type { ZoneFilters as ZoneFilterValues } from '@/types/zones';

export type ZoneFiltersProps = { filters: ZoneFilterValues };

/** Server-driven search and page-size controls for the zones list. */
export function ZoneFilters({ filters }: ZoneFiltersProps) {
    const { t } = useTranslation();
    const { setParam } = useTableQuery();
    const pageSizeOptions: SelectOption[] = [15, 30, 50, 100].map((count) => ({
        value: String(count),
        label: t('zones.index.filters.rowsOption', { count }),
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
                        htmlFor="zone-search"
                        className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                        {t('zones.index.filters.search')}
                    </label>
                    <Input
                        id="zone-search"
                        name="search"
                        type="search"
                        defaultValue={filters.search}
                        placeholder={t('zones.index.filters.searchPlaceholder')}
                    />
                </div>
                <Button type="submit" variant="outline">
                    {t('zones.index.filters.apply')}
                </Button>
            </form>
            <div className="sm:w-40">
                <label
                    htmlFor="zones-per-page"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                    {t('zones.index.filters.rows')}
                </label>
                <Select
                    id="zones-per-page"
                    aria-label={t('zones.index.filters.rows')}
                    value={String(filters.per_page)}
                    options={pageSizeOptions}
                    placeholder={t('zones.index.filters.rowsOption', { count: 15 })}
                    onValueChange={(value) => setParam('per_page', value)}
                />
            </div>
        </div>
    );
}
