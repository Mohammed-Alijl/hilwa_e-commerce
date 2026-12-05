<?php

namespace App\Services;

use App\Interfaces\FeaturedProductRepositoryInterface;
use App\Interfaces\ProductRepositoryInterface;
use Illuminate\Support\Facades\Log;
use Throwable;

class FeaturedProductService
{
    public function __construct(
        private FeaturedProductRepositoryInterface $featuredProduct,
        private ProductRepositoryInterface $products,
    ) {
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->featuredProduct->paginate($filters);

            return [
                'featuredProducts' => $page->appends($filters)->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Featured product index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            $products = $this->products->listActive();

            return [
                'products' => $products->map(fn (\App\Models\Product $p) => [
                    'id' => $p->id,
                    'name' => $p->getTranslation('name', app()->getLocale()) ?? $p->name,
                ])->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Featured product form data failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $featured = $this->featuredProduct->find($id);

            if (! $featured) {
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "Featured product {$id} not found."
                );
            }

            return ['featuredProduct' => $featured];
        } catch (Throwable $e) {
            Log::error('Featured product show failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): void
    {
        try {
            $this->featuredProduct->create($data);
        } catch (Throwable $e) {
            Log::error('Featured product creation failed', ['error' => $e->getMessage(), 'data' => $data]);
            throw $e;
        }
    }

    public function update(int $id, array $data): void
    {
        try {
            $updated = $this->featuredProduct->update($id, $data);

            if (! $updated) {
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "Featured product {$id} not found."
                );
            }
        } catch (Throwable $e) {
            Log::error('Featured product update failed', ['error' => $e->getMessage(), 'id' => $id, 'data' => $data]);
            throw $e;
        }
    }

    public function destroy(int $id): void
    {
        try {
            $deleted = $this->featuredProduct->delete($id);

            if (! $deleted) {
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "Featured product {$id} not found."
                );
            }
        } catch (Throwable $e) {
            Log::error('Featured product deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }
}
