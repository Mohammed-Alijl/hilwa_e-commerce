import { useTranslation } from 'react-i18next';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, type SelectOption } from '@/components/ui/select';
import { useTableQuery } from '@/hooks/use-table-query';
import type { CouponFilters as CouponFilterValues } from '@/types/coupons';

export type CouponFiltersProps = {
    filters: CouponFilterValues;
};

/** Server-driven search and page-size controls for the coupon list. */
export function CouponFilters({ filters }: CouponFiltersProps) {
    const { t } = useTranslation();
    const { setParam } = useTableQuery();
    const pageSizeOptions: SelectOption[] = [15, 30, 50, 100].map((count) => ({
        value: String(count),
        label: t('coupons.index.filters.rowsOption', { count }),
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
                        htmlFor="coupon-search"
                        className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                        {t('coupons.index.filters.search')}
                    </label>
                    <Input
                        id="coupon-search"
                        name="search"
                        type="search"
                        defaultValue={filters.search}
                        placeholder={t('coupons.index.filters.searchPlaceholder')}
                    />
                </div>
                <Button type="submit" variant="outline">
                    {t('coupons.index.filters.apply')}
                </Button>
            </form>

            <div className="sm:w-40">
                <label
                    htmlFor="coupons-per-page"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                    {t('coupons.index.filters.rows')}
                </label>
                <Select
                    id="coupons-per-page"
                    aria-label={t('coupons.index.filters.rows')}
                    value={String(filters.per_page)}
                    options={pageSizeOptions}
                    placeholder={t('coupons.index.filters.rowsOption', { count: 15 })}
                    onValueChange={(value) => setParam('per_page', value)}
                />
            </div>
        </div>
    );
}
