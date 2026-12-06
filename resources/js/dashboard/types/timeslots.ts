import type { Paginated } from '@/types/models';

export type DayOption = { id: number; name: string };

export type TimeslotRow = {
    id: number;
    day_id: number;
    day_name: string | null;
    start_time: string;
    end_time: string;
    total_order: number;
    display_order: number;
};

export type TimeslotFilters = {
    search: string;
    day_id: number | null;
    per_page: number;
    page: number;
};

export type TimeslotsIndexProps = {
    timeslots: Paginated<TimeslotRow>;
    days: DayOption[];
    filters: TimeslotFilters;
};

export type TimeslotFormData = {
    day_id: number | '';
    start_time: string;
    end_time: string;
    total_order: number | '';
    display_order: number | '';
};

export type TimeslotsFormProps = {
    days: DayOption[];
    timeslot?: TimeslotRow;
};

export type TimeslotsShowProps = {
    timeslot: TimeslotRow;
};
