import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { RoleFormData, RolesFormProps } from '@/types/roles';

function initialValues(props: RolesFormProps): RoleFormData {
    const role = props.role;
    return {
        name: role?.name ?? '',
        permission: role?.permissions ?? [],
    };
}

/** Role create/edit form with name and multi-select permissions. */
export function RoleForm(props: RolesFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.role !== undefined;
    const form = useForm<RoleFormData>(initialValues(props));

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
                        <Select
                            id="permission"
                            options={props.permissions.map((permission) => ({
                                value: permission.name,
                                label: `${permission.name}`,
                            }))}
                            placeholder={t('roles.form.details.selectPermissions')}
                            value={form.data.permission}
                            mode="multi"
                            onValueChange={(value) =>
                                form.setData('permission', Array.isArray(value) ? value : [value])
                            }
                        />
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
