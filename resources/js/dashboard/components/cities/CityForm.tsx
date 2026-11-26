import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { CityFormData, CitiesFormProps } from '@/types/cities';

function initialValues(props: CitiesFormProps): CityFormData {
    const city = props.city;
    return {
        name: city?.name ?? '',
        state_id: city?.state_id ?? 0,
    };
}

/** City create/edit form with name and state select. */
export function CityForm(props: CitiesFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.city !== undefined;
    const form = useForm<CityFormData>(initialValues(props));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { preserveScroll: true };

        if (editing && props.city) {
            form.put(route('cities.update', props.city.id), options);
        } else {
            form.post(route('cities.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {editing
                            ? t('cities.form.edit.title')
                            : t('cities.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="name"
                        label={t('cities.form.details.name')}
                        error={form.errors.name}
                        required
                    >
                        <Input
                            id="name"
                            value={form.data.name}
                            required
                            aria-invalid={Boolean(form.errors.name)}
                            aria-describedby="name-error"
                            onChange={(event) =>
                                form.setData('name', event.currentTarget.value)
                            }
                        />
                        <span id="name-error" hidden>{form.errors.name}</span>
                    </FormField>
                    <FormField
                        name="state_id"
                        label={t('cities.form.details.state')}
                        error={form.errors.state_id}
                        required
                    >
                        <Select
                            id="state_id"
                            options={props.states.map((state) => ({
                                value: String(state.id),
                                label: state.name,
                            }))}
                            placeholder={t('cities.form.details.selectState')}
                            value={String(form.data.state_id)}
                            mode="single"
                            onValueChange={(value) =>
                                form.setData('state_id', value ? parseInt(value, 10) : 0)
                            }
                        />
                        <span id="state_id-error" hidden>{form.errors.state_id}</span>
                    </FormField>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('cities.index')}>
                        {t('cities.form.cancel')}
                    </Link>
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('cities.form.saving')
                        : editing
                            ? t('cities.form.saveChanges')
                            : t('cities.form.createCity')}
                </Button>
            </div>
        </form>
    );
}
