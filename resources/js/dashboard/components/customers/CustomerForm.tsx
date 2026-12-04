import { useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Plus } from 'lucide-react';
import { useState, type FormEvent, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import {
    CustomerAddressFields,
    type CustomerAddressRow,
} from '@/components/customers/CustomerAddressFields';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUpload } from '@/components/ui/file-upload';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import type {
    CustomerAddress,
    CustomerAddressType,
    CustomerDetail,
    CustomerFormData,
    CustomerFormProps,
} from '@/types/customers';

type LocationLookup = {
    address?: string;
    district?: string;
    street?: string;
    postal_code?: string;
    state?: string;
    city?: string;
    error?: string;
};

const ADDRESS_ERROR_PATTERN =
    /^(address_id|deleted_address_ids|latitude|longitude|isDefault|address_type|use_for|status|address_two)(\.|$)/;

function initialValues(customer: CustomerDetail | null | undefined): CustomerFormData {
    const parts = (customer?.name ?? '').split(' ');

    return {
        first_name: parts[0] ?? '',
        last_name: parts.slice(1).join(' '),
        email: customer?.email ?? '',
        password: '',
        'confirm-password': '',
        mobile_number: customer?.mobile_number ?? '',
        pic: null,
    };
}

function toRow(address: CustomerAddress): CustomerAddressRow {
    return {
        id: address.id,
        latitude: String(address.latitude),
        longitude: String(address.longitude),
        state: address.state_name,
        city: address.city_name,
        district: address.district,
        street: address.street,
        addressOne: address.address_one,
        addressTwo: address.address_two,
        postalCode: address.postal_code,
        isDefault: address.is_default,
        addressType: address.address_type_id,
        useFor: address.use_for,
        status: address.status,
    };
}

function blankRow(addressTypes: CustomerAddressType[], useForTypes: string[]): CustomerAddressRow {
    return {
        id: 0,
        latitude: '',
        longitude: '',
        state: '',
        city: '',
        district: '',
        street: '',
        addressOne: '',
        addressTwo: '',
        postalCode: '',
        isDefault: false,
        addressType: addressTypes[0]?.id ?? 0,
        useFor: useForTypes[0] ?? 'delivery',
        status: true,
    };
}

export function CustomerForm({
    customer,
    address_types,
    country,
    use_for_types,
}: CustomerFormProps): ReactElement {
    const { t } = useTranslation();
    const pageErrors = usePage().props.errors;
    const editing = customer != null;
    const form = useForm<CustomerFormData>(initialValues(customer));
    const [rows, setRows] = useState<CustomerAddressRow[]>(customer?.addresses.map(toRow) ?? []);
    const [deletedAddressIds, setDeletedAddressIds] = useState<number[]>([]);
    const [lookingUp, setLookingUp] = useState<number | null>(null);
    const [lookupErrors, setLookupErrors] = useState<Record<number, string>>({});
    const [clientError, setClientError] = useState<string | null>(null);

    const serverAddressErrors = [
        ...new Set(
            Object.entries(pageErrors)
                .filter(([key]) => ADDRESS_ERROR_PATTERN.test(key))
                .map(([, message]) => message),
        ),
    ];

    function updateRow(index: number, patch: Partial<CustomerAddressRow>): void {
        setRows((current) =>
            current.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)),
        );
    }

    function addRow(): void {
        setRows((current) => [
            ...current,
            { ...blankRow(address_types, use_for_types), isDefault: current.length === 0 },
        ]);
    }

    function removeRow(index: number): void {
        const row = rows[index];
        if (row.id > 0) {
            setDeletedAddressIds((current) => [...current, row.id]);
        }
        setRows((current) => current.filter((_, rowIndex) => rowIndex !== index));
        setLookupErrors({});
    }

    async function lookup(index: number): Promise<void> {
        const row = rows[index];
        setLookingUp(index);
        setLookupErrors((current) => ({ ...current, [index]: '' }));

        try {
            const { data } = await axios.get<LocationLookup>(route('location'), {
                params: { latitude: row.latitude, longitude: row.longitude },
            });

            if (data.error) {
                setLookupErrors((current) => ({ ...current, [index]: data.error ?? '' }));

                return;
            }

            updateRow(index, {
                addressOne: data.address ?? '',
                district: data.district ?? '',
                street: data.street ?? '',
                postalCode: data.postal_code ?? '',
                state: data.state ?? '',
                city: data.city ?? '',
            });
        } catch {
            setLookupErrors((current) => ({
                ...current,
                [index]: t('customers.form.address.lookupFailed'),
            }));
        } finally {
            setLookingUp(null);
        }
    }

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        setClientError(null);

        if (rows.some((row) => row.latitude.trim() === '' || row.longitude.trim() === '')) {
            setClientError(t('customers.form.address.coordinatesRequired'));

            return;
        }

        form.transform((data) => ({
            ...data,
            ...(customer ? { _method: 'put' } : {}),
            address_id: rows.map((row) => row.id),
            latitude: rows.map((row) => Number(row.latitude)),
            longitude: rows.map((row) => Number(row.longitude)),
            isDefault: rows.map((row) => row.isDefault),
            address_type: rows.map((row) => row.addressType),
            use_for: rows.map((row) => row.useFor),
            status: rows.map((row) => row.status),
            address_two: rows.map((row) => row.addressTwo),
            deleted_address_ids: deletedAddressIds,
        }));

        const options = { forceFormData: true, preserveScroll: true };

        if (customer) {
            form.post(route('customers.update', customer.id), options);
        } else {
            form.post(route('customers.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('customers.form.details.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="first_name"
                        label={t('customers.form.details.firstName')}
                        error={form.errors.first_name}
                        required
                    >
                        <Input
                            id="first_name"
                            value={form.data.first_name}
                            autoComplete="given-name"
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
                        label={t('customers.form.details.lastName')}
                        error={form.errors.last_name}
                        required
                    >
                        <Input
                            id="last_name"
                            value={form.data.last_name}
                            autoComplete="family-name"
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
                        label={t('customers.form.details.email')}
                        error={form.errors.email}
                        required
                    >
                        <Input
                            id="email"
                            type="email"
                            value={form.data.email}
                            autoComplete="email"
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
                        label={t('customers.form.details.mobileNumber')}
                        error={form.errors.mobile_number}
                        required
                    >
                        <div className="flex h-10 w-full items-center rounded-lg border border-subtle bg-surface focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1">
                            <span className="ps-3 text-sm text-muted">
                                {t('customers.form.details.mobilePrefix')}
                            </span>
                            <Input
                                id="mobile_number"
                                type="tel"
                                inputMode="numeric"
                                maxLength={8}
                                value={form.data.mobile_number}
                                autoComplete="tel-national"
                                required
                                aria-invalid={Boolean(form.errors.mobile_number)}
                                aria-describedby="mobile_number-error"
                                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                                onChange={(event) =>
                                    form.setData(
                                        'mobile_number',
                                        event.currentTarget.value.replace(/\D/g, '').slice(0, 8),
                                    )
                                }
                            />
                        </div>
                        <span id="mobile_number-error" hidden>
                            {form.errors.mobile_number}
                        </span>
                    </FormField>
                    <FormField
                        name="password"
                        label={t('customers.form.details.password')}
                        error={form.errors.password}
                        required={!editing}
                        description={editing ? t('customers.form.details.passwordHint') : undefined}
                    >
                        <Input
                            id="password"
                            type="password"
                            value={form.data.password}
                            autoComplete="new-password"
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
                        label={t('customers.form.details.confirmPassword')}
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
                    <div className="space-y-2 sm:col-span-2">
                        {customer?.image_url ? (
                            <img
                                src={customer.image_url}
                                alt={customer.name}
                                className="h-16 w-16 rounded-xl border border-subtle object-cover"
                            />
                        ) : null}
                        <FileUpload
                            id="pic"
                            label={t('customers.form.details.image')}
                            accept="image/jpeg,image/png,image/svg+xml"
                            files={form.data.pic ? [form.data.pic] : []}
                            error={form.errors.pic}
                            onFilesChange={(files) => form.setData('pic', files[0] ?? null)}
                        />
                    </div>
                </CardContent>
            </Card>

            <section className="space-y-4" aria-labelledby="customer-addresses-title">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <h2
                            id="customer-addresses-title"
                            className="text-base font-semibold text-foreground"
                        >
                            {t('customers.form.addresses.title')}
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            {t('customers.form.addresses.description')}
                        </p>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={addRow}>
                        <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        {t('customers.form.addresses.add')}
                    </Button>
                </div>

                {clientError ? (
                    <p role="alert" className="text-sm text-danger">
                        {clientError}
                    </p>
                ) : null}
                {serverAddressErrors.map((message) => (
                    <p key={message} role="alert" className="text-sm text-danger">
                        {message}
                    </p>
                ))}

                {rows.length === 0 ? (
                    <p className="text-sm text-muted">{t('customers.form.addresses.empty')}</p>
                ) : (
                    rows.map((row, index) => (
                        <CustomerAddressFields
                            key={`${row.id}-${index}`}
                            index={index}
                            row={row}
                            country={country}
                            addressTypes={address_types}
                            useForTypes={use_for_types}
                            lookingUp={lookingUp === index}
                            lookupError={lookupErrors[index] || undefined}
                            onChange={updateRow}
                            onLookup={(rowIndex) => void lookup(rowIndex)}
                            onRemove={removeRow}
                        />
                    ))
                )}
            </section>

            <div className="flex justify-end">
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('customers.form.saving')
                        : editing
                          ? t('customers.form.save')
                          : t('customers.form.create')}
                </Button>
            </div>
        </form>
    );
}
