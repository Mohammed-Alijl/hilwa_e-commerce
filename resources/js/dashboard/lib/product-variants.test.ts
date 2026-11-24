import { describe, expect, it } from 'vitest';
import type { AttributeLookup, ProductVariant } from '@/types/products';
import { buildVariantCombinations, existingVariantKeys, variantKey } from './product-variants';

const attributes: AttributeLookup[] = [
    {
        id: 1,
        name: 'Color',
        values: [
            { id: 11, name: 'Red' },
            { id: 12, name: 'Blue' },
        ],
    },
    {
        id: 2,
        name: 'Size',
        values: [
            { id: 21, name: 'Small' },
            { id: 22, name: 'Large' },
        ],
    },
];

describe('product variant helpers', () => {
    it('builds one combination per selected attribute value', () => {
        const combinations = buildVariantCombinations(attributes, [1, 2], [11, 12, 21, 22]);

        expect(combinations).toHaveLength(4);
        expect(combinations[0]).toMatchObject({ names: ['Red', 'Small'], valueIds: [11, 21] });
        expect(combinations[3]).toMatchObject({ names: ['Blue', 'Large'], valueIds: [12, 22] });
    });

    it('uses the same key regardless of value order and skips saved variants', () => {
        expect(variantKey([22, 11])).toBe('11-22');

        const saved: ProductVariant[] = [
            {
                id: 7,
                price: 10,
                quantity: 2,
                image_url: null,
                values: [
                    { id: 11, name: 'Red' },
                    { id: 21, name: 'Small' },
                ],
            },
        ];

        expect(existingVariantKeys(saved).has(variantKey([21, 11]))).toBe(true);
    });
});
