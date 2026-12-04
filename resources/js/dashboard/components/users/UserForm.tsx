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
    const parts = (user?.name ?? '').split(' ');
    return {
        firstName: parts[0] ?? '',
        lastName: parts.slice(1).join(' ') ?? '',
        email: user?.email ?? '',
        password: '',
        confirmPassword: '',
        rolesName: user?.role ?? '',
        pic: null,
        code: '',
        mobileNumber: user?.mobileNumber ?? '',
        cityId: 0,
        address: '',
        limitState: false,
    };
}

/** User create/edit form with name, email, password, role, image and contact details. */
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
                        name="firstName"
                        label={t('users.form.details.firstName')}
                        error={form.errors.firstName}
                        required
                    >
                        <Input
                            id="firstName"
                            value={form.data.firstName}
                            required
                            aria-invalid={Boolean(form.errors.firstName)}
                            aria-describedby="firstName-error"
                            onChange={(event) =>
                                form.setData('firstName', event.currentTarget.value)
                            }
                        />
                    </FormField>
                    <FormField
                        name="lastName"
                        label={t('users.form.details.lastName')}
                        error={form.errors.lastName}
                        required
                    >
                        <Input
                            id="lastName"
                            value={form.data.lastName}
                            required
                            aria-invalid={Boolean(form.errors.lastName)}
                            aria-describedby="lastName-error"
                            onChange={(event) =>
                                form.setData('lastName', event.currentTarget.value)
                            }
                        />
                        <span id="lastName-error" hidden>
                            {form.errors.lastName}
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
                        name="confirmPassword"
                        label={t('users.form.details.confirmPassword')}
                        error={form.errors.confirmPassword}
                        required={!editing}
                    >
                        <Input
                            id="confirmPassword"
                            type="password"
                            value={form.data.confirmPassword}
                            aria-invalid={Boolean(form.errors.confirmPassword)}
                            aria-describedby="confirmPassword-error"
                            onChange={(event) =>
                                form.setData('confirmPassword', event.currentTarget.value)
                            }
                        />
                        <span id="confirmPassword-error" hidden>
                            {form.errors.confirmPassword}
                        </span>
                    </FormField>
                    <FormField
                        name="rolesName"
                        label={t('users.form.details.role')}
                        error={form.errors.rolesName}
                        required
                    >
                        <Select
                            id="rolesName"
                            options={props.roles.map((role) => ({
                                value: role.name,
                                label: role.name,
                            }))}
                            placeholder={t('users.form.details.selectRole')}
                            value={form.data.rolesName}
                            onValueChange={(value) => form.setData('rolesName', value)}
                        />
                        <span id="rolesName-error" hidden>
                            {form.errors.rolesName}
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
                        name="mobileNumber"
                        label={t('users.form.details.mobileNumber')}
                        error={form.errors.mobileNumber}
                        required
                    >
                        <Input
                            id="mobileNumber"
                            value={form.data.mobileNumber}
                            required
                            aria-invalid={Boolean(form.errors.mobileNumber)}
                            aria-describedby="mobileNumber-error"
                            onChange={(event) =>
                                form.setData('mobileNumber', event.currentTarget.value)
                            }
                        />
                        <span id="mobileNumber-error" hidden>
                            {form.errors.mobileNumber}
                        </span>
                    </FormField>
                    <FormField
                        name="cityId"
                        label={t('users.form.details.city')}
                        error={form.errors.cityId}
                        required
                    >
                        <Select
                            id="cityId"
                            options={props.states.map((state) => ({
                                value: String(state.id),
                                label: state.name,
                            }))}
                            placeholder={t('users.form.details.selectCity')}
                            value={String(form.data.cityId)}
                            onValueChange={(value) => form.setData('cityId', Number(value))}
                        />
                        <span id="cityId-error" hidden>
                            {form.errors.cityId}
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
                        name="limitState"
                        label={t('users.form.details.limitState')}
                        error={form.errors.limitState}
                    >
                        <Switch
                            checked={form.data.limitState}
                            onCheckedChange={(checked) => form.setData('limitState', checked)}
                        />
                        <span id="limitState-error" hidden>
                            {form.errors.limitState}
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
