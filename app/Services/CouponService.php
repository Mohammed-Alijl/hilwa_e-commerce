<?php

namespace App\Services;

use App\Interfaces\CouponRepositoryInterface;
use App\Interfaces\ProductRepositoryInterface;
use App\Models\Product;
use Illuminate\Support\Facades\Log;
use Throwable;

class CouponService
{
    public function __construct(
        private CouponRepositoryInterface $coupon,
        private ProductRepositoryInterface $products,
    ) {
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->coupon->paginate($filters);

            return [
                'coupons' => $page->appends($filters)->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Coupon index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(?int $couponId = null): array
    {
        try {
            $products = $this->products->listActive();

            if ($couponId !== null) {
                $coupon = $this->coupon->find($couponId);

                if ($coupon && ! $products->contains('id', $coupon['product_id'])) {
                    $products->push($this->products->find($coupon['product_id']));
                }
            }

            return [
                'products' => $products->map(fn (Product $product): array => [
                    'id' => $product->id,
                    'name' => $product->getTranslation('name', app()->getLocale()) ?? $product->name,
                ])->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Coupon form data failed', ['error' => $e->getMessage(), 'id' => $couponId]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $coupon = $this->coupon->find($id);

            if (! $coupon) {
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "Coupon {$id} not found."
                );
            }

            return ['coupon' => $coupon];
        } catch (Throwable $e) {
            Log::error('Coupon show failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): void
    {
        try {
            $this->coupon->create($data);
        } catch (Throwable $e) {
            Log::error('Coupon creation failed', ['error' => $e->getMessage(), 'data' => $data]);
            throw $e;
        }
    }

    public function update(int $id, array $data): void
    {
        try {
            $updated = $this->coupon->update($id, $data);

            if (! $updated) {
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "Coupon {$id} not found."
                );
            }
        } catch (Throwable $e) {
            Log::error('Coupon update failed', ['error' => $e->getMessage(), 'id' => $id, 'data' => $data]);
            throw $e;
        }
    }

    public function destroy(int $id): void
    {
        try {
            $deleted = $this->coupon->delete($id);

            if (! $deleted) {
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "Coupon {$id} not found."
                );
            }
        } catch (Throwable $e) {
            Log::error('Coupon deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }
}
