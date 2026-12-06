import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import type { PermissionOption, RoleFormData, RolesFormProps } from '@/types/roles';

function initialValues(props: RolesFormProps): RoleFormData {
    return {
        name: props.role?.name ?? '',
        permissions: props.role?.permissions ?? [],
    };
}

function permissionLabel(name: string, group: string): string {
    const action = name.endsWith(`_${group}`) ? name.slice(0, -(group.length + 1)) : name;
    return action.replace(/[-_]/g, ' ');
}

function groupLabel(group: string): string {
    return group.replace(/[-_]/g, ' ');
}

/** Role create/edit form with grouped permissions and select-all controls. */
export function RoleForm(props: RolesFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.role !== undefined;
    const form = useForm<RoleFormData>(initialValues(props));
    const groups = Object.entries(props.groupedPermissions) as [string, PermissionOption[]][];
    const allNames = groups.flatMap(([, items]) => items.map((item) => item.name));
    const allSelected =
        allNames.length > 0 && allNames.every((name) => form.data.permissions.includes(name));

    function setPermissions(next: string[]): void {
        form.setData('permissions', Array.from(new Set(next)));
    }

    function togglePermission(name: string, checked: boolean): void {
        const selected = form.data.permissions;
        setPermissions(checked ? [...selected, name] : selected.filter((value) => value !== name));
    }

    function toggleGroup(items: PermissionOption[], checked: boolean): void {
        const names = new Set(items.map((item) => item.name));
        const selected = form.data.permissions.filter((name) => !names.has(name));
        setPermissions(checked ? [...selected, ...names] : selected);
    }

    function toggleAll(checked: boolean): void {
        setPermissions(checked ? allNames : []);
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
                        {editing ? t('roles.form.edit.title') : t('roles.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="max-w-md">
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
                            <span id="name-error" hidden>
                                {form.errors.name}
                            </span>
                        </FormField>
                    </div>

                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-foreground">
                                    {t('roles.form.details.permissions')}
                                    <span className="text-danger" aria-hidden="true">
                                        {' '}
                                        *
                                    </span>
                                </p>
                                <p className="text-xs text-muted">
                                    {t('roles.form.details.permissionsHint')}
                                </p>
                            </div>
                            <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                                <Checkbox
                                    checked={allSelected}
                                    onCheckedChange={(checked) => toggleAll(checked === true)}
                                    aria-label={t('roles.form.details.selectAll')}
                                />
                                <span>{t('roles.form.details.selectAll')}</span>
                            </label>
                        </div>
                        {form.errors.permissions ? (
                            <p id="permissions-error" role="alert" className="text-xs text-danger">
                                {form.errors.permissions}
                            </p>
                        ) : null}

                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {groups.map(([group, items]) => {
                                const names = items.map((item) => item.name);
                                const selectedCount = names.filter((name) =>
                                    form.data.permissions.includes(name),
                                ).length;
                                const groupChecked =
                                    names.length > 0 && selectedCount === names.length;
                                return (
                                    <div
                                        key={group}
                                        className="rounded-xl border border-subtle bg-surface"
                                    >
                                        <div className="flex items-center justify-between gap-3 border-b border-subtle px-4 py-3">
                                            <div>
                                                <p className="text-sm font-semibold capitalize text-foreground">
                                                    {groupLabel(group)}
                                                </p>
                                                <p className="text-xs text-muted">
                                                    {selectedCount}/{names.length}
                                                </p>
                                            </div>
                                            <label className="flex items-center gap-2 text-xs font-medium text-muted">
                                                <Checkbox
                                                    checked={groupChecked}
                                                    onCheckedChange={(checked) =>
                                                        toggleGroup(items, checked === true)
                                                    }
                                                    aria-label={t(
                                                        'roles.form.details.selectGroup',
                                                        {
                                                            group: groupLabel(group),
                                                        },
                                                    )}
                                                />
                                                <span>{t('roles.form.details.all')}</span>
                                            </label>
                                        </div>
                                        <div className="grid gap-2 p-4">
                                            {items.map((permission) => (
                                                <label
                                                    key={permission.id}
                                                    htmlFor={`permission-${permission.id}`}
                                                    className="flex items-center gap-2 text-sm text-foreground"
                                                >
                                                    <Checkbox
                                                        id={`permission-${permission.id}`}
                                                        aria-label={permission.name}
                                                        checked={form.data.permissions.includes(
                                                            permission.name,
                                                        )}
                                                        onCheckedChange={(checked) =>
                                                            togglePermission(
                                                                permission.name,
                                                                checked === true,
                                                            )
                                                        }
                                                    />
                                                    <span className="capitalize">
                                                        {permissionLabel(permission.name, group)}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('roles.index')}>{t('roles.form.cancel')}</Link>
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
