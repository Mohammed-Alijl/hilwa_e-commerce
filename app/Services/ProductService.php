<?php

namespace App\Services;

use App\Interfaces\AttributeRepositoryInterface;
use App\Interfaces\CategoryRepositoryInterface;
use App\Interfaces\CityRepositoryInterface;
use App\Interfaces\ImageServiceInterface;
use App\Interfaces\ProductRepositoryInterface;
use App\Interfaces\StateRepositoryInterface;
use App\Interfaces\UnitRepositoryInterface;
use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class ProductService
{
    public function __construct(
        private ProductRepositoryInterface $products,
        private CategoryRepositoryInterface $categories,
        private UnitRepositoryInterface $units,
        private StateRepositoryInterface $states,
        private CityRepositoryInterface $cities,
        private AttributeRepositoryInterface $attributes,
        private ImageServiceInterface $images,
    ) {
    }

    public function list(): Collection
    {
        try {
            return $this->products->list();
        } catch (Throwable $e) {
            Log::error('Product listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        try {
            return $this->products->paginate($filters);
        } catch (Throwable $e) {
            Log::error('Product listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): Product
    {
        try {
            return $this->products->find($id);
        } catch (Throwable $e) {
            Log::error('Product lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): Product
    {
        try {
            return $this->products->create($this->productData($data));
        } catch (Throwable $e) {
            Log::error('Product creation failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function update(int $id, array $data): Product
    {
        try {
            return $this->products->update($id, $this->productData($data));
        } catch (Throwable $e) {
            Log::error('Product update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            $imageNames = $this->products->images($id)->pluck('name')->all();
            $variantImages = $this->products->variants($id)->pluck('image')->all();
            $deleted = DB::transaction(fn () => $this->products->delete($id));
            if ($deleted) {
                foreach ($imageNames as $name) {
                    $this->images->delete('img/products/'.$name);
                }
                foreach ($variantImages as $name) {
                    $this->images->delete('img/variants/'.$name);
                }
            }

            return $deleted;
        } catch (Throwable $e) {
            Log::error('Product deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function formData(?int $id = null): array
    {
        try {
            $data = [
                'categories' => $this->categories->getActiveCategories(),
                'units' => $this->units->list(),
                'products' => $this->products->listActive(),
                'states' => $this->states->list(),
                'cities' => $this->cities->list(),
                'attributes' => $this->attributes->getActiveAttributes(),
            ];
            if ($id !== null) {
                $data['product'] = $this->products->detail($id);
                $data['isComplex'] = $this->products->isComplex($id);
            }

            return $data;
        } catch (Throwable $e) {
            Log::error('Product form lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            return [
                'product' => $this->products->detail($id),
                'isComplex' => $this->products->isComplex($id),
            ];
        } catch (Throwable $e) {
            Log::error('Product detail lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function createWithRelations(array $data): Product
    {
        try {
            return DB::transaction(function () use ($data) {
                $product = $this->products->create($this->productData($data));
                $id = $product->id;

                $names = [];
                foreach ($data['images'] as $image) {
                    $names[] = $this->images->save($image, 'img/products');
                }
                $this->products->replaceImages($id, $names);

                $this->writeDiscounts($id, $data);
                $this->products->syncCities($id, $data['cities'] ?? []);
                $this->writeFeatured($id, $data);
                $this->products->syncRelated($id, $data['related_products'] ?? []);

                if ($data['product_type'] === 'complex') {
                    $this->writeComplex($id, $data);
                }

                return $product;
            });
        } catch (Throwable $e) {
            Log::error('Product creation with relations failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function updateWithRelations(int $id, array $data): Product
    {
        try {
            $oldNames = [];
            $obsoleteVariantImages = [];
            $product = DB::transaction(function () use ($id, $data, &$oldNames, &$obsoleteVariantImages) {
                $product = $this->products->update($id, $this->productData($data));

                if (! empty($data['images'])) {
                    $oldNames = $this->products->images($id)->pluck('name')->all();
                    $names = [];
                    foreach ($data['images'] as $image) {
                        $names[] = $this->images->save($image, 'img/products');
                    }
                    $this->products->replaceImages($id, $names);
                }

                $this->writeDiscounts($id, $data);
                $this->products->syncCities($id, $data['cities'] ?? []);
                $this->writeFeatured($id, $data);
                $this->products->syncRelated($id, $data['related_products'] ?? []);

                if ($data['product_type'] === 'complex') {
                    $obsoleteVariantImages = $this->writeComplex($id, $data);
                } else {
                    $this->products->syncAttributes($id, []);
                    $this->products->syncOptions($id, []);
                    $obsoleteVariantImages = $this->removeVariants($id);
                }

                return $product;
            });

            foreach ($oldNames as $oldName) {
                $this->images->delete('img/products/'.$oldName);
            }
            foreach ($obsoleteVariantImages as $image) {
                $this->images->delete('img/variants/'.$image);
            }

            return $product;
        } catch (Throwable $e) {
            Log::error('Product update with relations failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function productData(array $data): array
    {
        return [
            'name' => ['en' => $data['name_en'], 'ar' => $data['name_ar']],
            'description_en' => $data['description_en'],
            'description_ar' => $data['description_ar'],
            'sku' => $data['sku'],
            'weight_in_points' => $data['weight_in_points'],
            'price' => $data['price'],
            'special_price' => $data['spacial_price'],
            'min_quantity' => $data['min_quantity'],
            'max_quantity' => $data['max_quantity'],
            'category_id' => $data['category_id'],
            'unit_id' => $data['unit_id'],
            'status' => $data['status'],
            'show_customer_app' => $data['show_customer_app'],
            'stock_quantity' => $data['stock_quantity'],
            'stock_status' => $data['stock_status'],
        ];
    }

    private function writeDiscounts(int $id, array $data): void
    {
        $rows = [];
        foreach ($data['discount_type'] ?? [] as $index => $type) {
            [$start, $end] = $this->parseDiscountRange($data['discount_date'][$index]);
            $rows[] = [
                'discount_type' => $type,
                'discount_value' => $data['discount_value'][$index],
                'start_date' => $start,
                'end_date' => $end,
            ];
        }
        $this->products->replaceDiscounts($id, $rows);
    }

    private function writeFeatured(int $id, array $data): void
    {
        if (empty($data['featured_date'])) {
            $this->products->deleteFeatured($id);

            return;
        }

        [$start, $end] = $this->parseDiscountRange($data['featured_date']);
        $this->products->saveFeatured($id, [
            'start_at' => $start,
            'end_at' => $end,
            'display_order' => $data['display_order'],
            'status' => $data['featured_status'],
        ]);
    }

    /** @return array{string, string} */
    private function parseDiscountRange(string $range): array
    {
        $parts = explode(' to ', $range);

        return [
            date('Y-m-d', strtotime(trim($parts[0]))),
            date('Y-m-d', strtotime(trim($parts[1]))),
        ];
    }

    /** @return array<int, string> images made obsolete by the update */
    private function writeComplex(int $id, array $data): array
    {
        $this->products->syncAttributes($id, $data['attribute_id'] ?? []);
        $this->products->syncOptions($id, $data['attribute_value_id'] ?? []);

        if (! empty($data['old_variant_price'])) {
            $obsolete = $this->updateOldVariants($data);
        } else {
            $obsolete = $this->removeVariants($id);
        }

        $this->createVariants($id, $data);

        return $obsolete;
    }

    /** @return array<int, string> images made obsolete by the update */
    private function updateOldVariants(array $data): array
    {
        $obsolete = [];
        foreach ($data['old_variant_price'] as $index => $price) {
            $variantId = (int) $data['old_variant_id'][$index];
            $variant = $this->products->findVariant($variantId);
            $fields = [
                'price' => $price,
                'quantity' => $data['old_variant_quantity'][$index],
            ];
            $key = 'old_variant_image'.$variantId;
            if (isset($data[$key]) && $data[$key] instanceof UploadedFile) {
                $fields['image'] = $this->images->save($data[$key], 'img/variants');
                $obsolete[] = $variant->image;
            }
            $this->products->updateVariant($variantId, $fields);
        }

        return $obsolete;
    }

    private function createVariants(int $id, array $data): void
    {
        if (empty($data['variant_price'])) {
            return;
        }

        $values = $data['AttributeValues'] ?? [];
        $perVariant = count($data['variant_quantity']) > 0
            ? count($values) / count($data['variant_quantity'])
            : 0;
        $counter = 0;
        foreach ($data['variant_price'] as $index => $price) {
            $image = $data['variant_image'][$index] ?? null;
            $variant = $this->products->createVariant($id, [
                'price' => $price,
                'quantity' => $data['variant_quantity'][$index],
                'image' => $image instanceof UploadedFile
                    ? $this->images->save($image, 'img/variants')
                    : null,
            ]);
            for ($i = 0; $i < $perVariant; $i++) {
                $this->products->attachVariantValueByName($variant->id, $values[$counter++]);
            }
        }
    }

    /** @return array<int, string> images made obsolete by the update */
    private function removeVariants(int $id): array
    {
        $obsolete = [];
        foreach ($this->products->variants($id) as $variant) {
            $obsolete[] = $variant->image;
            $this->products->deleteVariant($variant->id);
        }

        return $obsolete;
    }
}
