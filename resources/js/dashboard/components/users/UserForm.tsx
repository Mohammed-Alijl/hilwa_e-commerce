import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { UserFormData, UsersFormProps } from '@/types/users';

function initialValues(props: UsersFormProps): UserFormData {
    const user = props.user;
    return {
        first_name: user?.first_name ?? '',
        last_name: user?.last_name ?? '',
        email: user?.email ?? '',
        password: '',
        'confirm-password': '',
        roles_name: user?.role ?? '',
        pic: null,
        code: user?.code ?? '',
        mobile_number: user?.mobile_number ?? '',
        city_id: user?.city_id ?? null,
        address: user?.address ?? '',
        limit_state: user?.limit_state ?? false,
    };
}

/** User create/edit form with the fields the UserRequest validates. */
export function UserForm(props: UsersFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.user !== undefined;
    const form = useForm<UserFormData>(initialValues(props));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { forceFormData: true, preserveScroll: true };

        if (editing && props.user) {
            // PHP cannot parse multipart PUT bodies; spoof the method like Blade's @method('PUT').
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(route('users.update', props.user.id), options);
        } else {
            form.post(route('users.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {editing ? t('users.form.edit.title') : t('users.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="first_name"
                        label={t('users.form.details.firstName')}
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
                        label={t('users.form.details.lastName')}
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
                        label={t('users.form.details.email')}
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
                        name="password"
                        label={t('users.form.details.password')}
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
                        label={t('users.form.details.confirmPassword')}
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
                    <FormField
                        name="roles_name"
                        label={t('users.form.details.role')}
                        error={form.errors.roles_name}
                        required
                    >
                        <Select
                            id="roles_name"
                            options={props.roles.map((role) => ({
                                value: role.name,
                                label: role.name,
                            }))}
                            placeholder={t('users.form.details.selectRole')}
                            value={form.data.roles_name}
                            aria-invalid={Boolean(form.errors.roles_name)}
                            aria-describedby="roles_name-error"
                            onValueChange={(value) => form.setData('roles_name', value)}
                        />
                        <span id="roles_name-error" hidden>
                            {form.errors.roles_name}
                        </span>
                    </FormField>
                    <FormField
                        name="code"
                        label={t('users.form.details.code')}
                        error={form.errors.code}
                        required
                    >
                        <Input
                            id="code"
                            value={form.data.code}
                            required
                            aria-invalid={Boolean(form.errors.code)}
                            aria-describedby="code-error"
                            onChange={(event) => form.setData('code', event.currentTarget.value)}
                        />
                        <span id="code-error" hidden>
                            {form.errors.code}
                        </span>
                    </FormField>
                    <FormField
                        name="mobile_number"
                        label={t('users.form.details.mobileNumber')}
                        error={form.errors.mobile_number}
                        required
                    >
                        <Input
                            id="mobile_number"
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
                        name="city_id"
                        label={t('users.form.details.city')}
                        error={form.errors.city_id}
                        required
                    >
                        <Select
                            id="city_id"
                            options={props.states.map((state) => ({
                                value: String(state.id),
                                label: state.name,
                            }))}
                            placeholder={t('users.form.details.selectCity')}
                            value={form.data.city_id === null ? '' : String(form.data.city_id)}
                            aria-invalid={Boolean(form.errors.city_id)}
                            aria-describedby="city_id-error"
                            onValueChange={(value) => form.setData('city_id', Number(value))}
                        />
                        <span id="city_id-error" hidden>
                            {form.errors.city_id}
                        </span>
                    </FormField>
                    <FormField
                        name="address"
                        label={t('users.form.details.address')}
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
                        name="limit_state"
                        label={t('users.form.details.limitState')}
                        error={form.errors.limit_state}
                    >
                        <Switch
                            checked={form.data.limit_state}
                            onCheckedChange={(checked) => form.setData('limit_state', checked)}
                        />
                        <span id="limit_state-error" hidden>
                            {form.errors.limit_state}
                        </span>
                    </FormField>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('users.index')}>{t('users.form.cancel')}</Link>
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('users.form.saving')
                        : editing
                          ? t('users.form.saveChanges')
                          : t('users.form.createUser')}
                </Button>
            </div>
        </form>
    );
}
