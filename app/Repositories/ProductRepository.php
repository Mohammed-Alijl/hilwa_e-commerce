<?php

namespace App\Repositories;

use App\Interfaces\ProductRepositoryInterface;
use App\Models\AttributeValue;
use App\Models\Product;
use App\Models\ProductDiscount;
use App\Models\ProductFeatured;
use App\Models\ProductImage;
use App\Models\Variant;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ProductRepository implements ProductRepositoryInterface
{
    public function list(): Collection
    {
        return Product::with(['images', 'category', 'unit'])->get();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return Product::with(['images', 'category', 'unit'])
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('name', 'like', '%'.$search.'%')
                        ->orWhere('sku', 'like', '%'.$search.'%');
                });
            })
            ->orderBy('id')
            ->paginate((int) ($filters['per_page'] ?? 15));
    }

    public function detail(int $id): Product
    {
        return Product::with([
            'images',
            'category',
            'unit',
            'discounts',
            'featured',
            'cities',
            'relatedProducts',
            'attributes',
            'options',
            'variants.values',
        ])->findOrFail($id);
    }

    public function listActive(): Collection
    {
        return Product::where('status', 1)->get();
    }

    public function find(int $id): Product
    {
        return Product::findOrFail($id);
    }

    public function create(array $data): Product
    {
        return Product::create($data);
    }

    public function update(int $id, array $data): Product
    {
        $product = $this->find($id);
        $product->update($data);

        return $product;
    }

    public function delete(int $id): bool
    {
        $product = $this->find($id);
        DB::table('related_products')->where('product_id', $id)->delete();
        $product->cities()->detach();
        $product->attributes()->detach();
        $product->options()->detach();

        return (bool) $product->delete();
    }

    public function isComplex(int $id): bool
    {
        return $this->find($id)->attributes()->count() > 0;
    }

    public function images(int $productId): Collection
    {
        return $this->find($productId)->images;
    }

    public function replaceImages(int $productId, array $names): void
    {
        ProductImage::where('product_id', $productId)->delete();
        foreach ($names as $name) {
            ProductImage::create(['product_id' => $productId, 'name' => $name]);
        }
    }

    public function replaceDiscounts(int $productId, array $rows): void
    {
        ProductDiscount::where('product_id', $productId)->delete();
        foreach ($rows as $row) {
            ProductDiscount::create(['product_id' => $productId] + $row);
        }
    }

    public function syncCities(int $productId, array $cityIds): void
    {
        $this->find($productId)->cities()->sync($cityIds);
    }

    public function syncRelated(int $productId, array $productIds): void
    {
        DB::table('related_products')->where('product_id', $productId)->delete();
        $rows = [];
        foreach ($productIds as $relatedId) {
            $rows[] = ['product_id' => $productId, 'related_product_id' => $relatedId];
        }
        if ($rows !== []) {
            DB::table('related_products')->insert($rows);
        }
    }

    public function syncAttributes(int $productId, array $attributeIds): void
    {
        $this->find($productId)->attributes()->sync($attributeIds);
    }

    public function syncOptions(int $productId, array $valueIds): void
    {
        $this->find($productId)->options()->sync($valueIds);
    }

    public function saveFeatured(int $productId, array $data): void
    {
        ProductFeatured::where('product_id', $productId)->delete();
        ProductFeatured::create(['product_id' => $productId] + $data);
    }

    public function deleteFeatured(int $productId): void
    {
        ProductFeatured::where('product_id', $productId)->delete();
    }

    public function variants(int $productId): Collection
    {
        return $this->find($productId)->variants;
    }

    public function findVariant(int $id): Variant
    {
        return Variant::findOrFail($id);
    }

    public function createVariant(int $productId, array $data): Variant
    {
        return Variant::create(['product_id' => $productId] + $data);
    }

    public function updateVariant(int $id, array $data): Variant
    {
        $variant = $this->findVariant($id);
        $variant->update($data);

        return $variant;
    }

    public function deleteVariant(int $id): void
    {
        $this->findVariant($id)->delete();
    }

    public function attachVariantValueByName(int $variantId, string $name): void
    {
        $value = AttributeValue::where('name', $name)->firstOrFail();
        DB::table('attribute_variant')->insert([
            'attribute_id' => $value->attribute->id,
            'variant_id' => $variantId,
            'attribute_value_id' => $value->id,
        ]);
    }
}
