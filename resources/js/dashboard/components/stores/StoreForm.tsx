import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { StoreFormData, StoreFormProps } from '@/types/stores';

function initialValues(store: StoreFormProps['store']): StoreFormData {
    return {
        language_id: null,
        name: store?.name ?? '',
        email: store?.email ?? '',
        mobile_number: store?.mobile_number ?? '',
        open_time: store?.open_time ?? '',
        close_time: store?.close_time ?? '',
        city_id: store?.city_id ?? null,
        latitude: store?.latitude?.toString() ?? '',
        longitude: store?.longitude?.toString() ?? '',
        zip_code: store?.zip_code ?? '',
        status: store?.status ?? true,
    };
}

export function StoreForm({ store, languages, states }: StoreFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = store !== null;
    const form = useForm<StoreFormData>(initialValues(store));

    const languageOptions = languages.map((language) => ({
        value: String(language.id),
        label: language.name,
    }));
    const stateOptions = states.map((state) => ({
        value: String(state.id),
        label: state.name,
    }));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { forceFormData: true, preserveScroll: true };

        if (store) {
            // PHP cannot parse multipart PUT bodies; spoof the method like Blade's @method('PUT').
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(route('stores.update', store.id), options);
        } else {
            form.post(route('stores.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('stores.form.details.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="name"
                        label={t('stores.form.details.name')}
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
                        name="language_id"
                        label={t('stores.form.details.language')}
                        error={form.errors.language_id}
                        required
                    >
                        <Select
                            id="language_id"
                            value={
                                form.data.language_id === null
                                    ? undefined
                                    : String(form.data.language_id)
                            }
                            options={languageOptions}
                            placeholder={t('stores.form.details.selectLanguage')}
                            onValueChange={(value) => form.setData('language_id', Number(value))}
                        />
                        <span id="language_id-error" hidden>
                            {form.errors.language_id}
                        </span>
                    </FormField>
                    <FormField
                        name="email"
                        label={t('stores.form.details.email')}
                        error={form.errors.email}
                        required
                    >
                        <Input
                            id="email"
                            type="email"
                            value={form.data.email}
                            required
                            aria-invalid={Boolean(form.errors.email)}
                            aria-describedby="email-error"
                            onChange={(event) => form.setData('email', event.currentTarget.value)}
                        />
                        <span id="email-error" hidden>
                            {form.errors.email}
                        </span>
                    </FormField>
                    <FormField
                        name="mobile_number"
                        label={t('stores.form.details.mobileNumber')}
                        error={form.errors.mobile_number}
                        required
                    >
                        <Input
                            id="mobile_number"
                            type="tel"
                            value={form.data.mobile_number}
                            required
                            aria-invalid={Boolean(form.errors.mobile_number)}
                            aria-describedby="mobile_number-error"
                            onChange={(event) =>
                                form.setData('mobile_number', event.currentTarget.value)
                            }
                        />
                        <span id="mobile_number-error" hidden>
                            {form.errors.mobile_number}
                        </span>
                    </FormField>
                    <FormField
                        name="open_time"
                        label={t('stores.form.details.openTime')}
                        error={form.errors.open_time}
                        required
                    >
                        <Input
                            id="open_time"
                            type="time"
                            value={form.data.open_time}
                            required
                            aria-invalid={Boolean(form.errors.open_time)}
                            aria-describedby="open_time-error"
                            onChange={(event) =>
                                form.setData('open_time', event.currentTarget.value)
                            }
                        />
                        <span id="open_time-error" hidden>
                            {form.errors.open_time}
                        </span>
                    </FormField>
                    <FormField
                        name="close_time"
                        label={t('stores.form.details.closeTime')}
                        error={form.errors.close_time}
                        required
                    >
                        <Input
                            id="close_time"
                            type="time"
                            value={form.data.close_time}
                            required
                            aria-invalid={Boolean(form.errors.close_time)}
                            aria-describedby="close_time-error"
                            onChange={(event) =>
                                form.setData('close_time', event.currentTarget.value)
                            }
                        />
                        <span id="close_time-error" hidden>
                            {form.errors.close_time}
                        </span>
                    </FormField>
                    <FormField
                        name="city_id"
                        label={t('stores.form.details.city')}
                        error={form.errors.city_id}
                        required
                    >
                        <Select
                            id="city_id"
                            value={
                                form.data.city_id === null ? undefined : String(form.data.city_id)
                            }
                            options={stateOptions}
                            placeholder={t('stores.form.details.selectCity')}
                            onValueChange={(value) => form.setData('city_id', Number(value))}
                        />
                        <span id="city_id-error" hidden>
                            {form.errors.city_id}
                        </span>
                    </FormField>{' '}
                    <FormField
                        name="latitude"
                        label={t('stores.form.details.latitude')}
                        error={form.errors.latitude}
                        required
                    >
                        <Input
                            id="latitude"
                            type="number"
                            step="any"
                            value={form.data.latitude}
                            required
                            aria-invalid={Boolean(form.errors.latitude)}
                            aria-describedby="latitude-error"
                            onChange={(event) =>
                                form.setData('latitude', event.currentTarget.value)
                            }
                        />
                        <span id="latitude-error" hidden>
                            {form.errors.latitude}
                        </span>
                    </FormField>
                    <FormField
                        name="longitude"
                        label={t('stores.form.details.longitude')}
                        error={form.errors.longitude}
                        required
                    >
                        <Input
                            id="longitude"
                            type="number"
                            step="any"
                            value={form.data.longitude}
                            required
                            aria-invalid={Boolean(form.errors.longitude)}
                            aria-describedby="longitude-error"
                            onChange={(event) =>
                                form.setData('longitude', event.currentTarget.value)
                            }
                        />
                        <span id="longitude-error" hidden>
                            {form.errors.longitude}
                        </span>
                    </FormField>
                    <FormField
                        name="zip_code"
                        label={t('stores.form.details.zipCode')}
                        error={form.errors.zip_code}
                        required
                    >
                        <Input
                            id="zip_code"
                            value={form.data.zip_code}
                            required
                            aria-invalid={Boolean(form.errors.zip_code)}
                            aria-describedby="zip_code-error"
                            onChange={(event) =>
                                form.setData('zip_code', event.currentTarget.value)
                            }
                        />
                        <span id="zip_code-error" hidden>
                            {form.errors.zip_code}
                        </span>
                    </FormField>
                    <FormField
                        name="status"
                        label={t('stores.form.details.status')}
                        error={form.errors.status}
                        required
                    >
                        <Switch
                            id="status"
                            checked={form.data.status}
                            onCheckedChange={(checked) => form.setData('status', checked)}
                        />
                        <span id="status-error" hidden>
                            {form.errors.status}
                        </span>
                    </FormField>
                </CardContent>
            </Card>
            <div className="flex justify-end">
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('stores.form.saving')
                        : editing
                          ? t('stores.form.save')
                          : t('stores.form.create')}
                </Button>
            </div>
        </form>
    );
}
