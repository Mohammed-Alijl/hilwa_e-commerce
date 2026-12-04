import { router, useForm } from '@inertiajs/react';
import { useEffect, useMemo, useState, type FormEvent, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { buildVariantCombinations, existingVariantKeys } from '@/lib/product-variants';
import type {
    ProductDetail,
    ProductFormData,
    ProductFormProps,
    ProductLookup,
} from '@/types/products';
import { DiscountEditor, type DiscountRow } from './DiscountEditor';
import { ImageUploader } from './ImageUploader';
import { VariantEditor, type VariantInput } from './VariantEditor';

function initialValues(product: ProductDetail | null): ProductFormData {
    return {
        product_type: product && product.attributes.length > 0 ? 'complex' : 'simple',
        name_en: product?.name_en ?? '',
        name_ar: product?.name_ar ?? '',
        description_en: product?.description_en ?? '',
        description_ar: product?.description_ar ?? '',
        sku: product?.sku ?? '',
        weight_in_points: product ? String(product.weight_in_points) : '0',
        price: product ? String(product.price) : '',
        spacial_price: product ? String(product.special_price) : '',
        min_quantity: product ? String(product.min_quantity) : '1',
        max_quantity: product ? String(product.max_quantity) : '',
        category_id: product?.category_id ?? null,
        unit_id: product?.unit_id ?? null,
        status: product?.status ?? true,
        show_customer_app: product?.show_customer_app ?? true,
        stock_quantity: product ? String(product.stock_quantity) : '',
        stock_status: product?.stock_status ?? '0',
        images: [],
        discount_type: product?.discounts.map((discount) => discount.discount_type) ?? [],
        discount_value: product?.discounts.map((discount) => String(discount.discount_value)) ?? [],
        discount_date:
            product?.discounts.map(
                (discount) => `${discount.start_date} to ${discount.end_date}`,
            ) ?? [],
        related_products: product?.related_products.map((related) => related.id) ?? [],
        states: [],
        cities: product?.cities.map((city) => city.id) ?? [],
        featured_date: product?.featured
            ? `${product.featured.start_date} to ${product.featured.end_date}`
            : '',
        display_order: product?.featured ? String(product.featured.display_order) : '',
        featured_status: product?.featured?.status ?? false,
    };
}

function initialVariantInputs(product: ProductDetail | null): Record<number, VariantInput> {
    return Object.fromEntries(
        (product?.variants ?? []).map((variant) => [
            variant.id,
            { price: String(variant.price), quantity: String(variant.quantity) },
        ]),
    );
}

function toggleNumber(list: number[], id: number, checked: boolean): number[] {
    if (checked) {
        return list.includes(id) ? list : [...list, id];
    }

    return list.filter((value) => value !== id);
}

/** Tab that owns a validation error, so a failed save never hides its message. */
function tabForError(key: string): string {
    if (key.startsWith('images')) {
        return 'images';
    }

    if (key.startsWith('discount')) {
        return 'discounts';
    }

    if (key.startsWith('related_products')) {
        return 'related';
    }

    if (key === 'states' || key.startsWith('cities')) {
        return 'cities';
    }

    if (key.startsWith('featured') || key === 'display_order') {
        return 'featured';
    }

    if (
        key.startsWith('attribute') ||
        key.startsWith('variant') ||
        key.startsWith('old_variant') ||
        key === 'AttributeValues'
    ) {
        return 'variants';
    }

    return 'details';
}

/** Shared create/edit product form; all validation stays in the Laravel request. */
export function ProductForm({
    product,
    products,
    categories,
    units,
    states,
    cities,
    attributes,
}: ProductFormProps): ReactElement {
    const { t } = useTranslation();
    const editing = product !== null;
    const form = useForm<ProductFormData>(initialValues(product));
    const errors: Record<string, string | undefined> = form.errors;

    const [selectedAttributes, setSelectedAttributes] = useState<number[]>(
        product?.attributes.map((attribute) => attribute.id) ?? [],
    );
    const [selectedValues, setSelectedValues] = useState<number[]>(product?.options ?? []);
    const [selectedStates, setSelectedStates] = useState<number[]>(() => {
        const cityIds = product?.cities.map((city) => city.id) ?? [];

        return [
            ...new Set(
                cities.filter((city) => cityIds.includes(city.id)).map((city) => city.state_id),
            ),
        ];
    });
    const [featuredEnabled, setFeaturedEnabled] = useState<boolean>(
        product ? product.featured !== null : false,
    );
    const [existingInputs, setExistingInputs] = useState<Record<number, VariantInput>>(
        initialVariantInputs(product),
    );
    const [existingImages, setExistingImages] = useState<Record<number, File | null>>({});
    const [newInputs, setNewInputs] = useState<Record<string, VariantInput>>({});
    const [newImages, setNewImages] = useState<Record<string, File | null>>({});
    const [activeTab, setActiveTab] = useState('details');

    useEffect(() => {
        if (!form.hasErrors) {
            return;
        }

        const firstError = Object.keys(errors)[0];

        if (firstError) {
            setActiveTab(tabForError(firstError));
        }
    }, [errors, form.hasErrors]);

    const isComplex = form.data.product_type === 'complex';
    const combinations = useMemo(() => {
        const saved = existingVariantKeys(product?.variants ?? []);

        return buildVariantCombinations(attributes, selectedAttributes, selectedValues).filter(
            (combination) => !saved.has(combination.key),
        );
    }, [attributes, product, selectedAttributes, selectedValues]);
    const filteredCities = selectedStates.length
        ? cities.filter((city) => selectedStates.includes(city.state_id))
        : cities;
    const categoryOptions = withCurrentLookup(categories, product?.category_id, product?.category);
    const unitOptions = withCurrentLookup(units, product?.unit_id, product?.unit);
    const discountRows: DiscountRow[] = form.data.discount_type.map((type, index) => ({
        discount_type: type,
        discount_value: form.data.discount_value[index] ?? '',
        discount_date: form.data.discount_date[index] ?? '',
    }));

    function setDiscountRows(rows: DiscountRow[]): void {
        form.setData((current) => ({
            ...current,
            discount_type: rows.map((row) => row.discount_type),
            discount_value: rows.map((row) => row.discount_value),
            discount_date: rows.map((row) => row.discount_date),
        }));
    }

    function toggleAttribute(id: number, checked: boolean): void {
        setSelectedAttributes((current) => toggleNumber(current, id, checked));

        if (!checked) {
            const valueIds =
                attributes
                    .find((attribute) => attribute.id === id)
                    ?.values.map((value) => value.id) ?? [];
            setSelectedValues((current) =>
                current.filter((valueId) => !valueIds.includes(valueId)),
            );
        }
    }

    function toggleState(id: number, checked: boolean): void {
        setSelectedStates((current) => toggleNumber(current, id, checked));

        if (!checked) {
            const cityIds = cities.filter((city) => city.state_id === id).map((city) => city.id);
            form.setData(
                'cities',
                form.data.cities.filter((cityId) => !cityIds.includes(cityId)),
            );
        }
    }

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        form.transform((data) => {
            const payload: Record<string, unknown> = {
                ...data,
                states: selectedStates,
                attribute_id: isComplex ? selectedAttributes : [],
                attribute_value_id: isComplex ? selectedValues : [],
                old_variant_id: isComplex
                    ? (product?.variants.map((variant) => variant.id) ?? [])
                    : [],
                old_variant_price: isComplex
                    ? (product?.variants.map(
                          (variant) => existingInputs[variant.id]?.price ?? '',
                      ) ?? [])
                    : [],
                old_variant_quantity: isComplex
                    ? (product?.variants.map(
                          (variant) => existingInputs[variant.id]?.quantity ?? '',
                      ) ?? [])
                    : [],
                variant_price: isComplex
                    ? combinations.map((combination) => newInputs[combination.key]?.price ?? '')
                    : [],
                variant_quantity: isComplex
                    ? combinations.map((combination) => newInputs[combination.key]?.quantity ?? '')
                    : [],
                variant_image: isComplex
                    ? combinations.map((combination) => newImages[combination.key] ?? null)
                    : [],
                AttributeValues: isComplex
                    ? combinations.flatMap((combination) => combination.names)
                    : [],
            };

            if (featuredEnabled) {
                payload.featured_date = data.featured_date;
                payload.display_order = data.display_order;
                payload.featured_status = data.featured_status;
            } else {
                delete payload.featured_date;
                delete payload.display_order;
                delete payload.featured_status;
            }

            for (const [id, file] of Object.entries(existingImages)) {
                if (file instanceof File) {
                    payload[`old_variant_image${id}`] = file;
                }
            }

            if (editing) {
                // PHP cannot parse multipart PUT bodies; spoof the method like Blade's @method('PUT').
                payload._method = 'put';
            }

            return payload;
        });

        const options = { forceFormData: true, preserveScroll: true };

        if (product) {
            form.post(route('products.update', product.id), options);
        } else {
            form.post(route('products.store'), options);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            {form.progress ? (
                <div className="text-sm text-muted" role="status">
                    {t('products.form.progress', { value: form.progress.percentage ?? 0 })}
                </div>
            ) : null}

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="flex h-auto flex-wrap justify-start">
                    <TabsTrigger value="details">{t('products.form.tabs.details')}</TabsTrigger>
                    <TabsTrigger value="images">{t('products.form.tabs.images')}</TabsTrigger>
                    <TabsTrigger value="discounts">{t('products.form.tabs.discounts')}</TabsTrigger>
                    <TabsTrigger value="related">{t('products.form.tabs.related')}</TabsTrigger>
                    <TabsTrigger value="cities">{t('products.form.tabs.cities')}</TabsTrigger>
                    <TabsTrigger value="featured">{t('products.form.tabs.featured')}</TabsTrigger>
                    {isComplex ? (
                        <TabsTrigger value="variants">
                            {t('products.form.tabs.variants')}
                        </TabsTrigger>
                    ) : null}
                </TabsList>

                <TabsContent value="details">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('products.form.details.title')}</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <FormField
                                name="product_type"
                                label={t('products.form.details.type')}
                                error={form.errors.product_type}
                                required
                            >
                                <Select
                                    id="product_type"
                                    value={form.data.product_type}
                                    options={[
                                        {
                                            value: 'simple',
                                            label: t('products.form.details.simple'),
                                        },
                                        {
                                            value: 'complex',
                                            label: t('products.form.details.complex'),
                                        },
                                    ]}
                                    placeholder={t('products.form.details.type')}
                                    onValueChange={(value) => {
                                        form.setData(
                                            'product_type',
                                            value === 'complex' ? 'complex' : 'simple',
                                        );

                                        // A tab opened before the attributes existed keeps empty props until a visit.
                                        if (value === 'complex' && attributes.length === 0) {
                                            router.reload({ only: ['attributes'] });
                                        }
                                    }}
                                />
                            </FormField>
                            <FormField
                                name="sku"
                                label={t('products.form.details.sku')}
                                error={form.errors.sku}
                                required
                            >
                                <Input
                                    id="sku"
                                    value={form.data.sku}
                                    required
                                    aria-invalid={Boolean(form.errors.sku)}
                                    aria-describedby="sku-error"
                                    onChange={(event) =>
                                        form.setData('sku', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="name_en"
                                label={t('products.form.details.nameEn')}
                                error={form.errors.name_en}
                                required
                            >
                                <Input
                                    id="name_en"
                                    value={form.data.name_en}
                                    required
                                    aria-invalid={Boolean(form.errors.name_en)}
                                    aria-describedby="name_en-error"
                                    onChange={(event) =>
                                        form.setData('name_en', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="name_ar"
                                label={t('products.form.details.nameAr')}
                                error={form.errors.name_ar}
                                required
                            >
                                <Input
                                    id="name_ar"
                                    value={form.data.name_ar}
                                    required
                                    dir="rtl"
                                    aria-invalid={Boolean(form.errors.name_ar)}
                                    aria-describedby="name_ar-error"
                                    onChange={(event) =>
                                        form.setData('name_ar', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="description_en"
                                label={t('products.form.details.descriptionEn')}
                                error={form.errors.description_en}
                                required
                            >
                                <Textarea
                                    id="description_en"
                                    value={form.data.description_en}
                                    required
                                    aria-invalid={Boolean(form.errors.description_en)}
                                    aria-describedby="description_en-error"
                                    onChange={(event) =>
                                        form.setData('description_en', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="description_ar"
                                label={t('products.form.details.descriptionAr')}
                                error={form.errors.description_ar}
                                required
                            >
                                <Textarea
                                    id="description_ar"
                                    value={form.data.description_ar}
                                    required
                                    dir="rtl"
                                    aria-invalid={Boolean(form.errors.description_ar)}
                                    aria-describedby="description_ar-error"
                                    onChange={(event) =>
                                        form.setData('description_ar', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="category_id"
                                label={t('products.form.details.category')}
                                error={form.errors.category_id}
                                required
                            >
                                <Select
                                    id="category_id"
                                    value={
                                        form.data.category_id === null
                                            ? undefined
                                            : String(form.data.category_id)
                                    }
                                    options={categoryOptions.map((category) => ({
                                        value: String(category.id),
                                        label: category.name,
                                    }))}
                                    placeholder={t('products.form.details.selectCategory')}
                                    onValueChange={(value) =>
                                        form.setData('category_id', Number(value))
                                    }
                                />
                            </FormField>
                            <FormField
                                name="unit_id"
                                label={t('products.form.details.unit')}
                                error={form.errors.unit_id}
                                required
                            >
                                <Select
                                    id="unit_id"
                                    value={
                                        form.data.unit_id === null
                                            ? undefined
                                            : String(form.data.unit_id)
                                    }
                                    options={unitOptions.map((unit) => ({
                                        value: String(unit.id),
                                        label: unit.name,
                                    }))}
                                    placeholder={t('products.form.details.selectUnit')}
                                    onValueChange={(value) =>
                                        form.setData('unit_id', Number(value))
                                    }
                                />
                            </FormField>
                            <FormField
                                name="price"
                                label={t('products.form.details.price')}
                                error={form.errors.price}
                                required
                            >
                                <Input
                                    id="price"
                                    inputMode="decimal"
                                    value={form.data.price}
                                    required
                                    aria-invalid={Boolean(form.errors.price)}
                                    aria-describedby="price-error"
                                    onChange={(event) =>
                                        form.setData('price', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="spacial_price"
                                label={t('products.form.details.specialPrice')}
                                error={form.errors.spacial_price}
                                required
                            >
                                <Input
                                    id="spacial_price"
                                    inputMode="decimal"
                                    value={form.data.spacial_price}
                                    required
                                    aria-invalid={Boolean(form.errors.spacial_price)}
                                    aria-describedby="spacial_price-error"
                                    onChange={(event) =>
                                        form.setData('spacial_price', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="weight_in_points"
                                label={t('products.form.details.weight')}
                                error={form.errors.weight_in_points}
                                required
                            >
                                <Input
                                    id="weight_in_points"
                                    inputMode="decimal"
                                    value={form.data.weight_in_points}
                                    required
                                    onChange={(event) =>
                                        form.setData('weight_in_points', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="stock_quantity"
                                label={t('products.form.details.stockQuantity')}
                                error={form.errors.stock_quantity}
                                required
                            >
                                <Input
                                    id="stock_quantity"
                                    inputMode="numeric"
                                    value={form.data.stock_quantity}
                                    required
                                    aria-invalid={Boolean(form.errors.stock_quantity)}
                                    aria-describedby="stock_quantity-error"
                                    onChange={(event) =>
                                        form.setData('stock_quantity', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="min_quantity"
                                label={t('products.form.details.minQuantity')}
                                error={form.errors.min_quantity}
                                required
                            >
                                <Input
                                    id="min_quantity"
                                    inputMode="numeric"
                                    value={form.data.min_quantity}
                                    required
                                    onChange={(event) =>
                                        form.setData('min_quantity', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="max_quantity"
                                label={t('products.form.details.maxQuantity')}
                                error={form.errors.max_quantity}
                                required
                            >
                                <Input
                                    id="max_quantity"
                                    inputMode="numeric"
                                    value={form.data.max_quantity}
                                    required
                                    onChange={(event) =>
                                        form.setData('max_quantity', event.currentTarget.value)
                                    }
                                />
                            </FormField>
                            <FormField
                                name="stock_status"
                                label={t('products.form.details.stockStatus')}
                                error={form.errors.stock_status}
                                required
                            >
                                <Select
                                    id="stock_status"
                                    value={form.data.stock_status}
                                    options={[
                                        { value: '0', label: t('products.stock.inStock') },
                                        { value: '1', label: t('products.stock.outOfStock') },
                                        { value: '2', label: t('products.stock.twoToThreeDays') },
                                        { value: '3', label: t('products.stock.fourToSevenDays') },
                                    ]}
                                    placeholder={t('products.form.details.stockStatus')}
                                    onValueChange={(value) => form.setData('stock_status', value)}
                                />
                            </FormField>
                            <FormField
                                name="status"
                                label={t('products.form.details.status')}
                                error={form.errors.status}
                                required
                            >
                                <Select
                                    id="status"
                                    value={form.data.status ? '1' : '0'}
                                    options={[
                                        { value: '1', label: t('products.status.active') },
                                        { value: '0', label: t('products.status.inactive') },
                                    ]}
                                    placeholder={t('products.form.details.status')}
                                    onValueChange={(value) => form.setData('status', value === '1')}
                                />
                            </FormField>
                            <FormField
                                name="show_customer_app"
                                label={t('products.form.details.showInApp')}
                                error={form.errors.show_customer_app}
                                required
                            >
                                <Select
                                    id="show_customer_app"
                                    value={form.data.show_customer_app ? '1' : '0'}
                                    options={[
                                        { value: '1', label: t('products.status.active') },
                                        { value: '0', label: t('products.status.inactive') },
                                    ]}
                                    placeholder={t('products.form.details.showInApp')}
                                    onValueChange={(value) =>
                                        form.setData('show_customer_app', value === '1')
                                    }
                                />
                            </FormField>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="images">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('products.form.images.title')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ImageUploader
                                id="images"
                                label={t('products.form.images.label')}
                                existing={product?.images}
                                files={form.data.images}
                                error={errors.images ?? errors['images.0']}
                                required={!editing}
                                onFilesChange={(files) => form.setData('images', files)}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="discounts">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('products.form.discounts.title')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <DiscountEditor
                                rows={discountRows}
                                errors={errors}
                                onChange={setDiscountRows}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="related">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('products.form.related.title')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="max-h-72 space-y-2 overflow-y-auto pe-2">
                                {products
                                    .filter((related) => related.id !== product?.id)
                                    .map((related) => (
                                        <label
                                            key={related.id}
                                            className="flex items-center gap-2 text-sm text-foreground"
                                        >
                                            <Checkbox
                                                checked={form.data.related_products.includes(
                                                    related.id,
                                                )}
                                                onCheckedChange={(checked) =>
                                                    form.setData(
                                                        'related_products',
                                                        toggleNumber(
                                                            form.data.related_products,
                                                            related.id,
                                                            checked === true,
                                                        ),
                                                    )
                                                }
                                            />
                                            {related.name}
                                        </label>
                                    ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="cities">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('products.form.cities.title')}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div>
                                <h3 className="mb-2 text-sm font-semibold text-foreground">
                                    {t('products.form.cities.states')}
                                </h3>
                                <div className="flex flex-wrap gap-4">
                                    {states.map((state) => (
                                        <label
                                            key={state.id}
                                            className="flex items-center gap-2 text-sm text-foreground"
                                        >
                                            <Checkbox
                                                checked={selectedStates.includes(state.id)}
                                                onCheckedChange={(checked) =>
                                                    toggleState(state.id, checked === true)
                                                }
                                            />
                                            {state.name}
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h3 className="mb-2 text-sm font-semibold text-foreground">
                                    {t('products.form.cities.cities')}
                                </h3>
                                <div className="max-h-72 space-y-2 overflow-y-auto pe-2">
                                    {filteredCities.map((city) => (
                                        <label
                                            key={city.id}
                                            className="flex items-center gap-2 text-sm text-foreground"
                                        >
                                            <Checkbox
                                                checked={form.data.cities.includes(city.id)}
                                                onCheckedChange={(checked) =>
                                                    form.setData(
                                                        'cities',
                                                        toggleNumber(
                                                            form.data.cities,
                                                            city.id,
                                                            checked === true,
                                                        ),
                                                    )
                                                }
                                            />
                                            {city.name}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="featured">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('products.form.featured.title')}</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <div className="flex items-center gap-3 sm:col-span-2">
                                <Switch
                                    id="featured_enabled"
                                    checked={featuredEnabled}
                                    onCheckedChange={setFeaturedEnabled}
                                />
                                <label
                                    htmlFor="featured_enabled"
                                    className="text-sm font-medium text-foreground"
                                >
                                    {t('products.form.featured.enabled')}
                                </label>
                            </div>
                            {featuredEnabled ? (
                                <>
                                    <FormField
                                        name="featured_date"
                                        label={t('products.form.featured.date')}
                                        description={t('products.form.dateRangeHint')}
                                        error={form.errors.featured_date}
                                        required
                                    >
                                        <Input
                                            id="featured_date"
                                            value={form.data.featured_date}
                                            required
                                            placeholder={t('products.form.dateRangePlaceholder')}
                                            aria-invalid={Boolean(form.errors.featured_date)}
                                            aria-describedby="featured_date-error"
                                            onChange={(event) =>
                                                form.setData(
                                                    'featured_date',
                                                    event.currentTarget.value,
                                                )
                                            }
                                        />
                                    </FormField>
                                    <FormField
                                        name="display_order"
                                        label={t('products.form.featured.displayOrder')}
                                        error={form.errors.display_order}
                                        required
                                    >
                                        <Input
                                            id="display_order"
                                            inputMode="numeric"
                                            value={form.data.display_order}
                                            required
                                            onChange={(event) =>
                                                form.setData(
                                                    'display_order',
                                                    event.currentTarget.value,
                                                )
                                            }
                                        />
                                    </FormField>
                                    <FormField
                                        name="featured_status"
                                        label={t('products.form.featured.status')}
                                        error={form.errors.featured_status}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Switch
                                                id="featured_status"
                                                checked={form.data.featured_status}
                                                onCheckedChange={(checked) =>
                                                    form.setData('featured_status', checked)
                                                }
                                            />
                                            <span className="text-sm text-muted">
                                                {form.data.featured_status
                                                    ? t('products.status.active')
                                                    : t('products.status.inactive')}
                                            </span>
                                        </div>
                                    </FormField>
                                </>
                            ) : null}
                        </CardContent>
                    </Card>
                </TabsContent>

                {isComplex ? (
                    <TabsContent value="variants">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('products.form.variants.title')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <VariantEditor
                                    attributes={attributes}
                                    selectedAttributeIds={selectedAttributes}
                                    selectedValueIds={selectedValues}
                                    onToggleAttribute={toggleAttribute}
                                    onToggleValue={(id, checked) =>
                                        setSelectedValues((current) =>
                                            toggleNumber(current, id, checked),
                                        )
                                    }
                                    existingVariants={product?.variants ?? []}
                                    existingInputs={existingInputs}
                                    onExistingInput={(id, changes) =>
                                        setExistingInputs((current) => ({
                                            ...current,
                                            [id]: {
                                                ...(current[id] ?? { price: '', quantity: '' }),
                                                ...changes,
                                            },
                                        }))
                                    }
                                    onExistingImage={(id, file) =>
                                        setExistingImages((current) => ({
                                            ...current,
                                            [id]: file,
                                        }))
                                    }
                                    combinations={combinations}
                                    newInputs={newInputs}
                                    onNewInput={(key, changes) =>
                                        setNewInputs((current) => ({
                                            ...current,
                                            [key]: {
                                                ...(current[key] ?? { price: '', quantity: '' }),
                                                ...changes,
                                            },
                                        }))
                                    }
                                    onNewImage={(key, file) =>
                                        setNewImages((current) => ({ ...current, [key]: file }))
                                    }
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>
                ) : null}
            </Tabs>

            <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? t('products.form.saving')
                        : editing
                          ? t('products.form.save')
                          : t('products.form.create')}
                </Button>
            </div>
        </form>
    );
}

function withCurrentLookup(
    lookups: ProductLookup[],
    currentId: number | undefined,
    currentName: string | null | undefined,
): ProductLookup[] {
    if (currentId === undefined || lookups.some((lookup) => lookup.id === currentId)) {
        return lookups;
    }

    return [{ id: currentId, name: currentName ?? String(currentId) }, ...lookups];
}
