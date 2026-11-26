import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { SettingFormData, SettingsFormProps } from '@/types/settings';

function initialValues(props: SettingsFormProps): SettingFormData {
    const setting = props.setting;
    return {
        displayName: setting?.displayName ?? '',
        namespace: setting?.namespace ?? '',
        key: setting?.key ?? '',
        type: setting?.type ?? 'string',
        value: setting?.value ?? '',
        booleanValue: setting?.type === 'boolean' ? setting.value === 'true' : false,
    };
}

/** Setting create/edit form with name, namespace, key, type and value. */
export function SettingForm(props: SettingsFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = props.setting !== undefined;
    const form = useForm<SettingFormData>(initialValues(props));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { preserveScroll: true };

        if (editing && props.setting) {
            form.put(route('settings.update', props.setting.id), options);
        } else {
            form.post(route('settings.store'), options);
        }
    }

    const isBoolean = form.data.type === 'boolean';

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {editing
                            ? t('settings.form.edit.title')
                            : t('settings.form.create.title')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="displayName"
                        label={t('settings.form.details.displayName')}
                        error={form.errors.displayName}
                        required
                    >
                        <Input
                            id="displayName"
                            value={form.data.displayName}
                            required
                            aria-invalid={Boolean(form.errors.displayName)}
                            aria-describedby="displayName-error"
                            onChange={(event) =>
                                form.setData('displayName', event.currentTarget.value)
                            }
                        />
                        <span id="displayName-error" hidden>
                            {form.errors.displayName}
                        </span>
                    </FormField>
                    <FormField
                        name="namespace"
                        label={t('settings.form.details.namespace')}
                        error={form.errors.namespace}
                        required
                    >
                        <Input
                            id="namespace"
                            value={form.data.namespace}
                            required
                            aria-invalid={Boolean(form.errors.namespace)}
                            aria-describedby="namespace-error"
                            onChange={(event) =>
                                form.setData('namespace', event.currentTarget.value)
                            }
                        />
                        <span id="namespace-error" hidden>
                            {form.errors.namespace}
                        </span>
                    </FormField>
                    <FormField
                        name="key"
                        label={t('settings.form.details.key')}
                        error={form.errors.key}
                        required
                    >
                        <Input
                            id="key"
                            value={form.data.key}
                            required
                            aria-invalid={Boolean(form.errors.key)}
                            aria-describedby="key-error"
                            onChange={(event) => form.setData('key', event.currentTarget.value)}
                        />
                        <span id="key-error" hidden>{form.errors.key}</span>
                    </FormField>
                    <FormField
                        name="type"
                        label={t('settings.form.details.type')}
                        error={form.errors.type}
                        required
                    >
                        <Select
                            id="type"
                            options={props.types.map((type) => ({
                                value: type,
                                label: type,
                            }))}
                            placeholder={t('settings.form.details.selectType')}
                            value={form.data.type}
                            onValueChange={(value) =>
                                form.setData('type', value)
                            }
                        />
                        <span id="type-error" hidden>{form.errors.type}</span>
                    </FormField>
                    {isBoolean ? (
                        <FormField
                            name="booleanValue"
                            label={t('settings.form.details.booleanValue')}
                            error={form.errors.booleanValue}
                        >
                            <Switch
                                checked={form.data.booleanValue}
                                onCheckedChange={(checked) =>
                                    form.setData('booleanValue', checked)
                                }
                            />
                        </FormField>
                    ) : (
                        <FormField
                            name="value"
                            label={t('settings.form.details.value')}
                            error={form.errors.value}
                        >
                            <Input
                                id="value"
                                value={form.data.value}
                                aria-invalid={Boolean(form.errors.value)}
                                aria-describedby="value-error"
                                onChange={(event) =>
                                    form.setData('value', event.currentTarget.value)
                                }
                            />
                            <span id="value-error" hidden>{form.errors.value}</span>
                        </FormField>
                    )}
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button type="button" asChild>
                    <Link href={route('settings.index')}>
                        {t('settings.form.cancel')}
                    </Link>
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('settings.form.saving')
                        : editing
                            ? t('settings.form.saveChanges')
                            : t('settings.form.createSetting')}
                </Button>
            </div>
        </form>
    );
}
