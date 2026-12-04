import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { UnitFormData, UnitFormProps } from '@/types/units';

function initialValues(unit: UnitFormProps['unit']): UnitFormData {
    return {
        id: unit?.id ?? null,
        language_id: null,
        name: unit?.name ?? '',
    };
}

/** Shared create/edit unit form; all validation stays in the Laravel request. */
export function UnitForm({ unit, languages }: UnitFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = unit !== null;
    const form = useForm<UnitFormData>(initialValues(unit));

    const languageOptions = languages.map((language) => ({
        value: String(language.id),
        label: `${language.name} (${language.code})`,
    }));

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { forceFormData: true, preserveScroll: true };

        if (unit) {
            // PHP cannot parse multipart PUT bodies; spoof the method like Blade's @method('PUT').
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(route('units.update', unit.id), options);
        } else {
            form.post(route('units.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('units.form.details.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="name"
                        label={t('units.form.details.name')}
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
                        label={t('units.form.details.language')}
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
                            placeholder={t('units.form.details.selectLanguage')}
                            onValueChange={(value) => form.setData('language_id', Number(value))}
                        />
                        <span id="language_id-error" hidden>
                            {form.errors.language_id}
                        </span>
                    </FormField>
                    <FormField name="id" label=" ">
                        <Input
                            id="id"
                            type="hidden"
                            value={form.data.id ?? ''}
                            onChange={(event) =>
                                form.setData('id', Number(event.currentTarget.value))
                            }
                        />
                    </FormField>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('units.form.saving')
                        : editing
                          ? t('units.form.save')
                          : t('units.form.create')}
                </Button>
            </div>
        </form>
    );
}
