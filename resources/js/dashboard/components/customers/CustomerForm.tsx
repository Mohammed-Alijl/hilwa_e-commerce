import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import type { CustomerFormData, CustomerFormProps } from '@/types/customers';

function initialValues(customer: CustomerFormProps['customer']): CustomerFormData {
    return {
        first_name: customer?.name?.split(' ')[0] ?? '',
        last_name: customer?.name?.split(' ').slice(1).join(' ') ?? '',
        email: customer?.email ?? '',
        password: '',
        'confirm-password': '',
        mobile_number: customer?.mobile_number ?? '',
        latitude: customer?.addresses.map((a) => a.latitude) ?? [],
        longitude: customer?.addresses.map((a) => a.longitude) ?? [],
        is_default: customer?.addresses.map((a) => a.is_default) ?? [],
        address_type: customer?.addresses.map((a) => a.address_type_id) ?? [],
        use_for: customer?.addresses.map((a) => a.use_for) ?? [],
        status: customer?.addresses.map((a) => a.status) ?? [],
        address_two: customer?.addresses.map(() => '') ?? [],
        image: null,
    };
}

export function CustomerForm({ customer }: CustomerFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = customer !== null;
    const form = useForm<CustomerFormData>(initialValues(customer));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { forceFormData: true, preserveScroll: true };

        if (customer) {
            form.put(route('customers.update', customer.id), options);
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
                        label={t('customers.form.details.password')}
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
                        label={t('customers.form.details.confirmPassword')}
                        error={form.errors['confirm-password']}
                        required={!editing}
                    >
                        <Input
                            id="confirm-password"
                            type="password"
                            value={form.data['confirm-password']}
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
                </CardContent>
            </Card>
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
