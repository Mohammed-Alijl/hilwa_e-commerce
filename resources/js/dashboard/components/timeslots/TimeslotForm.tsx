import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { TimeslotFormData, TimeslotsFormProps } from '@/types/timeslots';

function initialValues(props: TimeslotsFormProps): TimeslotFormData {
    return {
        day_id: props.timeslot?.day_id ?? '',
        start_time: props.timeslot?.start_time ?? '',
        end_time: props.timeslot?.end_time ?? '',
        total_order: props.timeslot?.total_order ?? '',
        display_order: props.timeslot?.display_order ?? '',
    };
}

/** Timeslot create/edit form. */
export function TimeslotForm(props: TimeslotsFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.timeslot !== undefined;
    const form = useForm<TimeslotFormData>(initialValues(props));
    const dayOptions = props.days.map((day) => ({ value: String(day.id), label: day.name }));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { preserveScroll: true };
        if (editing && props.timeslot)
            form.put(route('timeslots.update', props.timeslot.id), options);
        else form.post(route('timeslots.store'), options);
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {editing
                            ? t('timeslots.form.edit.title')
                            : t('timeslots.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="day_id"
                        label={t('timeslots.form.day')}
                        error={form.errors.day_id}
                        required
                    >
                        <Select
                            id="day_id"
                            value={form.data.day_id === '' ? undefined : String(form.data.day_id)}
                            options={dayOptions}
                            placeholder={t('timeslots.form.selectDay')}
                            onValueChange={(value) => form.setData('day_id', Number(value))}
                        />
                        <span id="day_id-error" hidden>
                            {form.errors.day_id}
                        </span>
                    </FormField>
                    <FormField
                        name="start_time"
                        label={t('timeslots.form.startTime')}
                        error={form.errors.start_time}
                        required
                    >
                        <Input
                            id="start_time"
                            type="time"
                            value={form.data.start_time}
                            required
                            aria-invalid={Boolean(form.errors.start_time)}
                            aria-describedby="start_time-error"
                            onChange={(e) => form.setData('start_time', e.currentTarget.value)}
                        />
                        <span id="start_time-error" hidden>
                            {form.errors.start_time}
                        </span>
                    </FormField>
                    <FormField
                        name="end_time"
                        label={t('timeslots.form.endTime')}
                        error={form.errors.end_time}
                        required
                    >
                        <Input
                            id="end_time"
                            type="time"
                            value={form.data.end_time}
                            required
                            aria-invalid={Boolean(form.errors.end_time)}
                            aria-describedby="end_time-error"
                            onChange={(e) => form.setData('end_time', e.currentTarget.value)}
                        />
                        <span id="end_time-error" hidden>
                            {form.errors.end_time}
                        </span>
                    </FormField>
                    <FormField
                        name="total_order"
                        label={t('timeslots.form.totalOrder')}
                        error={form.errors.total_order}
                        required
                    >
                        <Input
                            id="total_order"
                            type="number"
                            min={1}
                            value={form.data.total_order}
                            required
                            aria-invalid={Boolean(form.errors.total_order)}
                            aria-describedby="total_order-error"
                            onChange={(e) =>
                                form.setData(
                                    'total_order',
                                    e.currentTarget.value === ''
                                        ? ''
                                        : Number(e.currentTarget.value),
                                )
                            }
                        />
                        <span id="total_order-error" hidden>
                            {form.errors.total_order}
                        </span>
                    </FormField>
                    <FormField
                        name="display_order"
                        label={t('timeslots.form.displayOrder')}
                        error={form.errors.display_order}
                        required
                    >
                        <Input
                            id="display_order"
                            type="number"
                            min={1}
                            value={form.data.display_order}
                            required
                            aria-invalid={Boolean(form.errors.display_order)}
                            aria-describedby="display_order-error"
                            onChange={(e) =>
                                form.setData(
                                    'display_order',
                                    e.currentTarget.value === ''
                                        ? ''
                                        : Number(e.currentTarget.value),
                                )
                            }
                        />
                        <span id="display_order-error" hidden>
                            {form.errors.display_order}
                        </span>
                    </FormField>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('timeslots.index')}>{t('timeslots.form.cancel')}</Link>
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('timeslots.form.saving')
                        : editing
                          ? t('timeslots.form.saveChanges')
                          : t('timeslots.form.createTimeslot')}
                </Button>
            </div>
        </form>
    );
}
