import { router } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { DayOption, TimeslotFilters as Filters } from '@/types/timeslots';

type Props = { filters: Filters; days: DayOption[] };

export function TimeslotFilters({ filters, days }: Props): ReactElement {
    const { t } = useTranslation();
    const [search, setSearch] = useState(filters.search);
    const [dayId, setDayId] = useState(filters.day_id === null ? '' : String(filters.day_id));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        router.get(
            route('timeslots.index'),
            { search: search || undefined, day_id: dayId || undefined, per_page: filters.per_page },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    return (
        <Card>
            <CardContent className="p-4">
                <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="grid flex-1 gap-1.5">
                        <label
                            htmlFor="timeslot-search"
                            className="text-sm font-medium text-foreground"
                        >
                            {t('timeslots.index.filters.search')}
                        </label>
                        <Input
                            id="timeslot-search"
                            value={search}
                            onChange={(e) => setSearch(e.currentTarget.value)}
                            placeholder={t('timeslots.index.filters.searchPlaceholder')}
                        />
                    </div>
                    <div className="grid gap-1.5 sm:w-56">
                        <label className="text-sm font-medium text-foreground">
                            {t('timeslots.index.filters.day')}
                        </label>
                        <Select
                            value={dayId || undefined}
                            options={[
                                { value: '', label: t('timeslots.index.filters.allDays') },
                                ...days.map((d) => ({ value: String(d.id), label: d.name })),
                            ]}
                            placeholder={t('timeslots.index.filters.allDays')}
                            onValueChange={(value) => setDayId(value)}
                        />
                    </div>
                    <Button type="submit">{t('timeslots.index.filters.apply')}</Button>
                </form>
            </CardContent>
        </Card>
    );
}
