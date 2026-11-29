import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import type { RoleFormData, RolesFormProps } from '@/types/roles';

function initialValues(props: RolesFormProps): RoleFormData {
    const role = props.role;
    return {
        name: role?.name ?? '',
        permission: role?.permissions ?? [],
    };
}

/** Role create/edit form with name and multiple permission grants. */
export function RoleForm(props: RolesFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.role !== undefined;
    const form = useForm<RoleFormData>(initialValues(props));

    function togglePermission(name: string, checked: boolean): void {
        const selected = form.data.permission;
        form.setData(
            'permission',
            checked ? [...selected, name] : selected.filter((grant) => grant !== name),
        );
    }

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { preserveScroll: true };

        if (editing && props.role) {
            form.put(route('roles.update', props.role.id), options);
        } else {
            form.post(route('roles.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {editing
                            ? t('roles.form.edit.title')
                            : t('roles.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="name"
                        label={t('roles.form.details.name')}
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
                        name="permission"
                        label={t('roles.form.details.permissions')}
                        error={form.errors.permission}
                        required
                    >
                        <div
                            role="group"
                            aria-label={t('roles.form.details.permissions')}
                            className="grid gap-2"
                        >
                            {props.permissions.map((permission) => (
                                <label
                                    key={permission.id}
                                    htmlFor={`permission-${permission.id}`}
                                    className="flex items-center gap-2 text-sm text-foreground"
                                >
                                    <Checkbox
                                        id={`permission-${permission.id}`}
                                        aria-label={permission.name}
                                        checked={form.data.permission.includes(permission.name)}
                                        onCheckedChange={(checked) =>
                                            togglePermission(permission.name, checked === true)
                                        }
                                    />
                                    <span>{permission.name}</span>
                                </label>
                            ))}
                        </div>
                        <span id="permission-error" hidden>{form.errors.permission}</span>
                    </FormField>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('roles.index')}>
                        {t('roles.form.cancel')}
                    </Link>
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('roles.form.saving')
                        : editing
                            ? t('roles.form.saveChanges')
                            : t('roles.form.createRole')}
                </Button>
            </div>
        </form>
    );
}
