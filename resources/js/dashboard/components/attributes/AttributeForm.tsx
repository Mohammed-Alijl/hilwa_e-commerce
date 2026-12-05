import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { AttributeFormData, AttributeFormProps } from '@/types/attributes';

function initialValues(
    attribute: AttributeFormProps['attribute'],
    languages: AttributeFormProps['languages'],
): AttributeFormData {
    const defaultLanguage = languages.find((language) => language.code === 'en') ?? languages[0];

    return {
        name: attribute ? (attribute.name_translations.en ?? attribute.name) : '',
        language_id: defaultLanguage?.id ?? null,
        display_order: attribute ? String(attribute.display_order) : '1',
        frontend_type: attribute?.frontend_type ?? 'menu',
        status: attribute?.status ?? true,
    };
}

/** Shared create/edit attribute form; all validation stays in the Laravel request. */
export function AttributeForm({ attribute, languages }: AttributeFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = Boolean(attribute);
    const form = useForm<AttributeFormData>(initialValues(attribute, languages));

    const languageOptions = languages.map((language) => ({
        value: String(language.id),
        label: `${language.name} (${language.code})`,
    }));

    function changeLanguage(value: string): void {
        const language = languages.find((item) => String(item.id) === value);
        form.setData('language_id', Number(value));
        if (attribute && language) {
            form.setData('name', attribute.name_translations[language.code] ?? '');
        }
    }

    const frontendTypeOptions = [
        { value: 'menu', label: t('attributes.form.frontendTypes.menu') },
        { value: 'list', label: t('attributes.form.frontendTypes.list') },
        { value: 'color', label: t('attributes.form.frontendTypes.color') },
        { value: 'image', label: t('attributes.form.frontendTypes.image') },
    ];

    const hasValues = Boolean(attribute?.values.length);
    const currentType = attribute?.frontend_type;
    const typeLocked = hasValues && (currentType === 'color' || currentType === 'image');
    const availableTypes =
        hasValues && (currentType === 'list' || currentType === 'menu')
            ? frontendTypeOptions.filter((option) => ['menu', 'list'].includes(option.value))
            : frontendTypeOptions;

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { forceFormData: true, preserveScroll: true };

        if (attribute) {
            // PHP cannot parse multipart PUT bodies; spoof the method like Blade's @method('PUT').
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(route('attributes.update', attribute.id), options);
        } else {
            form.post(route('attributes.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('attributes.form.details.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="name"
                        label={t('attributes.form.details.name')}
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
                        label={t('attributes.form.details.language')}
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
                            placeholder={t('attributes.form.details.selectLanguage')}
                            disabled={!editing}
                            onValueChange={changeLanguage}
                        />
                        <span id="language_id-error" hidden>
                            {form.errors.language_id}
                        </span>
                    </FormField>
                    <FormField
                        name="display_order"
                        label={t('attributes.form.details.displayOrder')}
                        error={form.errors.display_order}
                        required
                    >
                        <Input
                            id="display_order"
                            type="number"
                            min="1"
                            value={form.data.display_order}
                            required
                            aria-invalid={Boolean(form.errors.display_order)}
                            aria-describedby="display_order-error"
                            onChange={(event) =>
                                form.setData('display_order', event.currentTarget.value)
                            }
                        />
                        <span id="display_order-error" hidden>
                            {form.errors.display_order}
                        </span>
                    </FormField>
                    <FormField
                        name="frontend_type"
                        label={t('attributes.form.details.frontendType')}
                        error={form.errors.frontend_type}
                        required
                    >
                        <Select
                            id="frontend_type"
                            value={form.data.frontend_type}
                            options={availableTypes}
                            placeholder={t('attributes.form.details.selectFrontendType')}
                            disabled={typeLocked}
                            onValueChange={(value) => form.setData('frontend_type', value)}
                        />
                        <span id="frontend_type-error" hidden>
                            {form.errors.frontend_type}
                        </span>
                    </FormField>
                    <FormField
                        name="status"
                        label={t('attributes.form.details.status')}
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
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('attributes.form.saving')
                        : editing
                          ? t('attributes.form.save')
                          : t('attributes.form.create')}
                </Button>
            </div>
        </form>
    );
}
