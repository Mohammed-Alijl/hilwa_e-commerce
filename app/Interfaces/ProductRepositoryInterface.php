<?php

namespace App\Interfaces;

use App\Models\Product;
use App\Models\Variant;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface ProductRepositoryInterface
{
    /** All products. */
    public function list(): Collection;

    /** Paginate products with optional name/SKU search. */
    public function paginate(array $filters): LengthAwarePaginator;

    /** Active products for form lookups. */
    public function listActive(): Collection;

    /** Find a product or fail. */
    public function find(int $id): Product;

    /** Find a product with every relation the detail and edit screens read. */
    public function detail(int $id): Product;

    /** Persist a prepared product (translations included). */
    public function create(array $data): Product;

    /** Update a product or fail. */
    public function update(int $id, array $data): Product;

    /** Delete a product and its dependent rows or fail. */
    public function delete(int $id): bool;

    /** Whether the product has attributes (a "complex" product). */
    public function isComplex(int $id): bool;

    /** Product image rows. */
    public function images(int $productId): Collection;

    /** Replace all image rows for a product. */
    public function replaceImages(int $productId, array $names): void;

    /** Replace all discount rows for a product. */
    public function replaceDiscounts(int $productId, array $rows): void;

    /** Replace restricted cities. */
    public function syncCities(int $productId, array $cityIds): void;

    /** Replace related-product rows (product_id / related_product_id). */
    public function syncRelated(int $productId, array $productIds): void;

    /** Replace attached attributes. */
    public function syncAttributes(int $productId, array $attributeIds): void;

    /** Replace attached attribute values (options). */
    public function syncOptions(int $productId, array $valueIds): void;

    /** Replace the featured row. */
    public function saveFeatured(int $productId, array $data): void;

    /** Remove the featured row. */
    public function deleteFeatured(int $productId): void;

    /** Product variants. */
    public function variants(int $productId): Collection;

    /** Find a variant or fail. */
    public function findVariant(int $id): Variant;

    /** Create a variant. */
    public function createVariant(int $productId, array $data): Variant;

    /** Update a variant or fail. */
    public function updateVariant(int $id, array $data): Variant;

    /** Delete a variant or fail. */
    public function deleteVariant(int $id): void;

    /** Link an attribute value (by name) to a variant. */
    public function attachVariantValueByName(int $variantId, string $name): void;
}
