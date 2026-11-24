import type { AttributeLookup, ProductVariant, VariantCombination } from '@/types/products';

/** Stable key for a set of attribute values, independent of selection order. */
export function variantKey(valueIds: number[]): string {
    return [...valueIds].sort((left, right) => left - right).join('-');
}

/** Cartesian product of the selected attribute values, one row per variant. */
export function buildVariantCombinations(
    attributes: AttributeLookup[],
    selectedAttributeIds: number[],
    selectedValueIds: number[],
): VariantCombination[] {
    const groups = attributes
        .filter((attribute) => selectedAttributeIds.includes(attribute.id))
        .map((attribute) => ({
            values: attribute.values.filter((value) => selectedValueIds.includes(value.id)),
        }))
        .filter((group) => group.values.length > 0);

    let combinations: Array<{ names: string[]; valueIds: number[] }> = [
        { names: [], valueIds: [] },
    ];

    for (const group of groups) {
        combinations = combinations.flatMap((combination) =>
            group.values.map((value) => ({
                names: [...combination.names, value.name],
                valueIds: [...combination.valueIds, value.id],
            })),
        );
    }

    return combinations
        .filter((combination) => combination.valueIds.length > 0)
        .map((combination) => ({
            ...combination,
            key: variantKey(combination.valueIds),
        }));
}

/** Keys of the variants already saved, so the form only offers genuinely new rows. */
export function existingVariantKeys(variants: ProductVariant[]): Set<string> {
    return new Set(
        variants
            .filter((variant) => variant.values.length > 0)
            .map((variant) => variantKey(variant.values.map((value) => value.id))),
    );
}
