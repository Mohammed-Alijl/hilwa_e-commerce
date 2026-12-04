import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { FileUpload } from '@/components/ui/file-upload';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { DriverFormData, DriverFormProps } from '@/types/drivers';

function initialValues(driver: DriverFormProps['driver']): DriverFormData {
    const parts = (driver?.name ?? '').split(' ');
    return {
        first_name: parts[0] ?? '',
        last_name: parts.slice(1).join(' ') ?? '',
        email: driver?.email ?? '',
        password: '',
        'confirm-password': '',
        mobile_number: driver?.mobile_number ?? '',
        zone_id: driver?.zone_id ?? null,
        address: driver?.address ?? '',
        status: driver?.status ?? true,
        image: null,
    };
}

export function DriverForm({ driver, zones }: DriverFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = driver != null;
    const form = useForm<DriverFormData>(initialValues(driver));
    const zoneOptions = zones.map((zone) => ({
        value: String(zone.id),
        label: zone.name,
    }));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { forceFormData: true, preserveScroll: true };

        if (driver) {
            // PHP cannot parse multipart PUT bodies; spoof the method like Blade's @method('PUT').
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(route('drivers.update', driver.id), options);
        } else {
            form.post(route('drivers.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('drivers.form.details.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="first_name"
                        label={t('drivers.form.details.firstName')}
                        error={form.errors.first_name}
                        required
                    >
                        <Input
                            id="first_name"
                            value={form.data.first_name}
                            required
                            aria-invalid={Boolean(form.errors.first_name)}
                            aria-describedby="first_name-error"
                            onChange={(event) =>
                                form.setData('first_name', event.currentTarget.value)
                            }
                        />
                        <span id="first_name-error" hidden>
                            {form.errors.first_name}
                        </span>
                    </FormField>
                    <FormField
                        name="last_name"
                        label={t('drivers.form.details.lastName')}
                        error={form.errors.last_name}
                        required
                    >
                        <Input
                            id="last_name"
                            value={form.data.last_name}
                            required
                            aria-invalid={Boolean(form.errors.last_name)}
                            aria-describedby="last_name-error"
                            onChange={(event) =>
                                form.setData('last_name', event.currentTarget.value)
                            }
                        />
                        <span id="last_name-error" hidden>
                            {form.errors.last_name}
                        </span>
                    </FormField>
                    <FormField
                        name="email"
                        label={t('drivers.form.details.email')}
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
                        label={t('drivers.form.details.mobileNumber')}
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
                        name="password"
                        label={t('drivers.form.details.password')}
                        error={form.errors.password}
                        required={!editing}
                    >
                        <Input
                            id="password"
                            type="password"
                            value={form.data.password}
                            required={!editing}
                            aria-invalid={Boolean(form.errors.password)}
                            aria-describedby="password-error"
                            onChange={(event) =>
                                form.setData('password', event.currentTarget.value)
                            }
                        />
                        <span id="password-error" hidden>
                            {form.errors.password}
                        </span>
                    </FormField>
                    <FormField
                        name="confirm-password"
                        label={t('drivers.form.details.confirmPassword')}
                        error={form.errors['confirm-password']}
                        required={!editing}
                    >
                        <Input
                            id="confirm-password"
                            type="password"
                            value={form.data['confirm-password']}
                            autoComplete="new-password"
                            required={!editing}
                            aria-invalid={Boolean(form.errors['confirm-password'])}
                            aria-describedby="confirm-password-error"
                            onChange={(event) =>
                                form.setData('confirm-password', event.currentTarget.value)
                            }
                        />
                        <span id="confirm-password-error" hidden>
                            {form.errors['confirm-password']}
                        </span>
                    </FormField>
                    <FormField
                        name="zone_id"
                        label={t('drivers.form.details.zone')}
                        error={form.errors.zone_id}
                        required
                    >
                        <Select
                            id="zone_id"
                            value={
                                form.data.zone_id === null ? undefined : String(form.data.zone_id)
                            }
                            options={zoneOptions}
                            placeholder={t('drivers.form.details.selectZone')}
                            onValueChange={(value) => form.setData('zone_id', Number(value))}
                        />
                        <span id="zone_id-error" hidden>
                            {form.errors.zone_id}
                        </span>
                    </FormField>
                    <FormField
                        name="address"
                        label={t('drivers.form.details.address')}
                        error={form.errors.address}
                    >
                        <Input
                            id="address"
                            value={form.data.address}
                            aria-invalid={Boolean(form.errors.address)}
                            aria-describedby="address-error"
                            onChange={(event) => form.setData('address', event.currentTarget.value)}
                        />
                        <span id="address-error" hidden>
                            {form.errors.address}
                        </span>
                    </FormField>
                    <FormField
                        name="status"
                        label={t('drivers.form.details.status')}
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
                    <FileUpload
                        id="image"
                        label={t('drivers.form.details.image')}
                        accept="image/jpeg,image/png,image/svg+xml"
                        files={form.data.image ? [form.data.image] : []}
                        error={form.errors.image}
                        required={!editing}
                        onFilesChange={(files) => form.setData('image', files[0] ?? null)}
                    />
                </CardContent>
            </Card>
            <div className="flex justify-end">
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('drivers.form.saving')
                        : editing
                          ? t('drivers.form.save')
                          : t('drivers.form.create')}
                </Button>
            </div>
        </form>
    );
}
