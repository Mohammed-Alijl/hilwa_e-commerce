import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { FileUpload } from '@/components/ui/file-upload';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { CategoryFormData, CategoryFormProps } from '@/types/categories';

function initialValues(
    category: CategoryFormProps['category'],
    languages: CategoryFormProps['languages'],
    parentCategoryId: number | null,
): CategoryFormData {
    const defaultLanguage = languages.find((language) => language.code === 'en') ?? languages[0];

    return {
        name: category ? (category.name_translations.en ?? category.name) : '',
        language_id: defaultLanguage?.id ?? null,
        display_order: category ? String(category.display_order) : '1',
        color_code: category?.color_code ?? '#000000',
        status: category?.status ?? true,
        parent_category_id: category?.parent_category_id ?? parentCategoryId,
        image: null,
    };
}

/** Shared create/edit category form; all validation stays in the Laravel request. */
export function CategoryForm({
    category,
    categories,
    languages,
    parent_category_id,
}: CategoryFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = category !== null;
    const form = useForm<CategoryFormData>(
        initialValues(category, languages, parent_category_id ?? null),
    );

    const categoryOptions = categories
        .filter((option) => option.id !== category?.id)
        .map((option) => ({
            value: String(option.id),
            label: option.name,
        }));
    const languageOptions = languages.map((language) => ({
        value: String(language.id),
        label: `${language.name} (${language.code})`,
    }));

    function changeLanguage(value: string): void {
        const language = languages.find((item) => String(item.id) === value);
        form.setData('language_id', Number(value));
        if (category && language) {
            form.setData('name', category.name_translations[language.code] ?? '');
        }
    }

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const options = { forceFormData: true, preserveScroll: true };
        if (category) {
            // PHP cannot parse multipart PUT bodies; spoof the method like Blade's @method('PUT').
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(route('categories.update', category.id), options);
        } else {
            form.post(route('categories.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('categories.form.details.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="name"
                        label={t('categories.form.details.name')}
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
                        label={t('categories.form.details.language')}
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
                            placeholder={t('categories.form.details.selectLanguage')}
                            disabled={!editing}
                            onValueChange={changeLanguage}
                        />
                        <span id="language_id-error" hidden>
                            {form.errors.language_id}
                        </span>
                    </FormField>
                    <FormField
                        name="display_order"
                        label={t('categories.form.details.displayOrder')}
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
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('categories.form.appearance.title')}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        name="color_code"
                        label={t('categories.form.details.colorCode')}
                        error={form.errors.color_code}
                        required
                    >
                        <Input
                            id="color_code"
                            type="color"
                            value={form.data.color_code}
                            required
                            aria-invalid={Boolean(form.errors.color_code)}
                            aria-describedby="color_code-error"
                            onChange={(event) =>
                                form.setData('color_code', event.currentTarget.value)
                            }
                        />
                        <span id="color_code-error" hidden>
                            {form.errors.color_code}
                        </span>
                    </FormField>
                    <FormField
                        name="status"
                        label={t('categories.form.details.status')}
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
                    <FormField
                        name="parent_category_id"
                        label={t('categories.form.details.parentCategory')}
                        error={form.errors.parent_category_id}
                    >
                        <Select
                            id="parent_category_id"
                            value={
                                form.data.parent_category_id === null
                                    ? parent_category_id === undefined ||
                                      parent_category_id === null
                                        ? undefined
                                        : String(parent_category_id)
                                    : String(form.data.parent_category_id)
                            }
                            options={[
                                { value: '', label: t('categories.form.details.noParent') },
                                ...categoryOptions,
                            ]}
                            placeholder={t('categories.form.details.selectParentCategory')}
                            onValueChange={(value) =>
                                form.setData(
                                    'parent_category_id',
                                    value === '' ? null : Number(value),
                                )
                            }
                        />
                        <span id="parent_category_id-error" hidden>
                            {form.errors.parent_category_id}
                        </span>
                    </FormField>
                    <FileUpload
                        id="image"
                        label={t('categories.form.details.image')}
                        accept="image/jpeg,image/png,image/gif,image/svg+xml"
                        files={form.data.image ? [form.data.image] : []}
                        error={form.errors.image}
                        onFilesChange={(files) => form.setData('image', files[0] ?? null)}
                    />
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('categories.form.saving')
                        : editing
                          ? t('categories.form.save')
                          : t('categories.form.create')}
                </Button>
            </div>
        </form>
    );
}
