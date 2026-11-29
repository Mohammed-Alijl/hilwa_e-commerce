import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { ZoneFormData, ZonesFormProps } from '@/types/zones';

function initialValues(props: ZonesFormProps): ZoneFormData {
    const zone = props.zone;
    return {
        name: zone?.name ?? '',
        city_id: zone?.city_id ?? 0,
        store_id: zone?.store_id ?? 0,
        status: zone?.status ?? true,
        postal_codes: zone?.postal_codes ?? '',
    };
}

/** Zone create/edit form with name, city, store, status and postal codes. */
export function ZoneForm(props: ZonesFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.zone !== undefined;
    const form = useForm<ZoneFormData>(initialValues(props));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { preserveScroll: true };

        if (editing && props.zone) {
            form.put(route('zones.update', props.zone.id), options);
        } else {
            form.post(route('zones.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {editing ? t('zones.form.edit.title') : t('zones.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="name"
                        label={t('zones.form.details.name')}
                        error={form.errors.name}
                        required
                    >
                        <Input
                            id="name"
                            value={form.data.name}
                            required
                            aria-invalid={Boolean(form.errors.name)}
                            aria-describedby="name-error"
                            onChange={(event) => form.setData('name', event.currentTarget.value)}
                        />
                        <span id="name-error" hidden>
                            {form.errors.name}
                        </span>
                    </FormField>
                    <FormField
                        name="city_id"
                        label={t('zones.form.details.city')}
                        error={form.errors.city_id}
                        required
                    >
                        <Select
                            id="city_id"
                            options={props.states.map((state) => ({
                                value: String(state.id),
                                label: state.name,
                            }))}
                            placeholder={t('zones.form.details.selectCity')}
                            value={String(form.data.city_id)}
                            onValueChange={(value) =>
                                form.setData('city_id', value ? parseInt(value, 10) : 0)
                            }
                        />
                        <span id="city_id-error" hidden>
                            {form.errors.city_id}
                        </span>
                    </FormField>
                    <FormField
                        name="store_id"
                        label={t('zones.form.details.store')}
                        error={form.errors.store_id}
                        required
                    >
                        <Select
                            id="store_id"
                            options={props.stores.map((store) => ({
                                value: String(store.id),
                                label: store.name,
                            }))}
                            placeholder={t('zones.form.details.selectStore')}
                            value={String(form.data.store_id)}
                            onValueChange={(value) =>
                                form.setData('store_id', value ? parseInt(value, 10) : 0)
                            }
                        />
                        <span id="store_id-error" hidden>
                            {form.errors.store_id}
                        </span>
                    </FormField>
                    <FormField
                        name="status"
                        label={t('zones.form.details.status')}
                        error={form.errors.status}
                        required
                    >
                        <Select
                            id="status"
                            options={[
                                { value: '1', label: t('zones.form.details.statusActive') },
                                { value: '0', label: t('zones.form.details.statusInactive') },
                            ]}
                            placeholder={t('zones.form.details.selectStatus')}
                            value={String(form.data.status ? 1 : 0)}
                            onValueChange={(value) => form.setData('status', value === '1')}
                        />
                        <span id="status-error" hidden>
                            {form.errors.status}
                        </span>
                    </FormField>
                    <FormField
                        name="postal_codes"
                        label={t('zones.form.details.postalCodes')}
                        error={form.errors.postal_codes}
                        required
                    >
                        <Input
                            id="postal_codes"
                            value={form.data.postal_codes}
                            required
                            aria-invalid={Boolean(form.errors.postal_codes)}
                            aria-describedby="postal_codes-error"
                            onChange={(event) =>
                                form.setData('postal_codes', event.currentTarget.value)
                            }
                        />
                        <span id="postal_codes-error" hidden>
                            {form.errors.postal_codes}
                        </span>
                    </FormField>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('zones.index')}>{t('zones.form.cancel')}</Link>
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('zones.form.saving')
                        : editing
                          ? t('zones.form.saveChanges')
                          : t('zones.form.createZone')}
                </Button>
            </div>
        </form>
    );
}
