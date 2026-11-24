import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form/FormField';
import { Input } from '@/components/ui/input';
import type { AttributeLookup, ProductVariant, VariantCombination } from '@/types/products';

export type VariantInput = {
    price: string;
    quantity: string;
};

export type VariantEditorProps = {
    attributes: AttributeLookup[];
    selectedAttributeIds: number[];
    selectedValueIds: number[];
    onToggleAttribute: (id: number, checked: boolean) => void;
    onToggleValue: (id: number, checked: boolean) => void;
    existingVariants: ProductVariant[];
    existingInputs: Record<number, VariantInput>;
    onExistingInput: (id: number, changes: Partial<VariantInput>) => void;
    onExistingImage: (id: number, file: File | null) => void;
    combinations: VariantCombination[];
    newInputs: Record<string, VariantInput>;
    onNewInput: (key: string, changes: Partial<VariantInput>) => void;
    onNewImage: (key: string, file: File | null) => void;
};

/** Attribute picker plus the variant rows that the selected values generate. */
export function VariantEditor({
    attributes,
    selectedAttributeIds,
    selectedValueIds,
    onToggleAttribute,
    onToggleValue,
    existingVariants,
    existingInputs,
    onExistingInput,
    onExistingImage,
    combinations,
    newInputs,
    onNewInput,
    onNewImage,
}: VariantEditorProps): ReactElement {
    const { t } = useTranslation();

    return (
        <div className="space-y-6">
            <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">
                    {t('products.form.attributes.title')}
                </h3>
                {attributes.length === 0 ? (
                    <p className="text-sm text-muted">{t('products.form.attributes.empty')}</p>
                ) : (
                    attributes.map((attribute) => {
                        const attributeSelected = selectedAttributeIds.includes(attribute.id);

                        return (
                            <fieldset key={attribute.id} className="space-y-3">
                                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                                    <Checkbox
                                        checked={attributeSelected}
                                        onCheckedChange={(checked) =>
                                            onToggleAttribute(attribute.id, checked === true)
                                        }
                                    />
                                    {attribute.name}
                                </label>
                                {attributeSelected ? (
                                    <div className="ms-6 flex flex-wrap gap-4">
                                        {attribute.values.map((value) => (
                                            <label
                                                key={value.id}
                                                className="flex items-center gap-2 text-sm text-foreground"
                                            >
                                                <Checkbox
                                                    checked={selectedValueIds.includes(value.id)}
                                                    onCheckedChange={(checked) =>
                                                        onToggleValue(value.id, checked === true)
                                                    }
                                                />
                                                {value.name}
                                            </label>
                                        ))}
                                    </div>
                                ) : null}
                            </fieldset>
                        );
                    })
                )}
            </div>

            <div className="space-y-4 border-t border-subtle pt-4">
                <h3 className="text-sm font-semibold text-foreground">
                    {t('products.form.variants.title')}
                </h3>

                {existingVariants.map((variant) => {
                    const input = existingInputs[variant.id] ?? { price: '', quantity: '' };

                    return (
                        <div
                            key={variant.id}
                            className="grid gap-3 rounded-lg border border-subtle p-4 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            <p className="text-sm font-medium text-foreground sm:col-span-2 lg:col-span-4">
                                {variant.values.map((value) => value.name).join(', ')}
                            </p>
                            <FormField
                                name={`old_variant_price_${variant.id}`}
                                label={t('products.form.variants.price')}
                                required
                            >
                                <Input
                                    id={`old_variant_price_${variant.id}`}
                                    inputMode="decimal"
                                    value={input.price}
                                    required
                                    onChange={(event) =>
                                        onExistingInput(variant.id, {
                                            price: event.currentTarget.value,
                                        })
                                    }
                                />
                            </FormField>
                            <FormField
                                name={`old_variant_quantity_${variant.id}`}
                                label={t('products.form.variants.quantity')}
                                required
                            >
                                <Input
                                    id={`old_variant_quantity_${variant.id}`}
                                    inputMode="numeric"
                                    value={input.quantity}
                                    required
                                    onChange={(event) =>
                                        onExistingInput(variant.id, {
                                            quantity: event.currentTarget.value,
                                        })
                                    }
                                />
                            </FormField>
                            <div className="sm:col-span-2">
                                <FormField
                                    name={`old_variant_image_${variant.id}`}
                                    label={t('products.form.variants.replaceImage')}
                                >
                                    <Input
                                        id={`old_variant_image_${variant.id}`}
                                        type="file"
                                        accept="image/jpeg,image/png,image/svg+xml"
                                        onChange={(event) =>
                                            onExistingImage(
                                                variant.id,
                                                event.currentTarget.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                </FormField>
                            </div>
                        </div>
                    );
                })}

                {combinations.map((combination) => {
                    const input = newInputs[combination.key] ?? { price: '', quantity: '' };

                    return (
                        <div
                            key={combination.key}
                            className="grid gap-3 rounded-lg border border-subtle p-4 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            <p className="text-sm font-medium text-foreground sm:col-span-2 lg:col-span-4">
                                {combination.names.join(', ')}
                            </p>
                            <FormField
                                name={`variant_price_${combination.key}`}
                                label={t('products.form.variants.price')}
                                required
                            >
                                <Input
                                    id={`variant_price_${combination.key}`}
                                    inputMode="decimal"
                                    value={input.price}
                                    required
                                    onChange={(event) =>
                                        onNewInput(combination.key, {
                                            price: event.currentTarget.value,
                                        })
                                    }
                                />
                            </FormField>
                            <FormField
                                name={`variant_quantity_${combination.key}`}
                                label={t('products.form.variants.quantity')}
                                required
                            >
                                <Input
                                    id={`variant_quantity_${combination.key}`}
                                    inputMode="numeric"
                                    value={input.quantity}
                                    required
                                    onChange={(event) =>
                                        onNewInput(combination.key, {
                                            quantity: event.currentTarget.value,
                                        })
                                    }
                                />
                            </FormField>
                            <div className="sm:col-span-2">
                                <FormField
                                    name={`variant_image_${combination.key}`}
                                    label={t('products.form.variants.image')}
                                    required
                                >
                                    <Input
                                        id={`variant_image_${combination.key}`}
                                        type="file"
                                        accept="image/jpeg,image/png,image/svg+xml"
                                        required
                                        onChange={(event) =>
                                            onNewImage(
                                                combination.key,
                                                event.currentTarget.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                </FormField>
                            </div>
                        </div>
                    );
                })}

                {existingVariants.length === 0 && combinations.length === 0 ? (
                    <p className="text-sm text-muted">{t('products.form.variants.empty')}</p>
                ) : null}
            </div>
        </div>
    );
}
