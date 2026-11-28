<?php

namespace App\Services;

use App\Interfaces\CouponRepositoryInterface;
use Illuminate\Support\Facades\Log;
use Throwable;

class CouponService
{
    public function __construct(private CouponRepositoryInterface $coupon)
    {
    }

    public function indexData(): array
    {
        try {
            return [
                'coupons' => $this->coupon->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Coupon index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            $products = app(\App\Interfaces\ProductRepositoryInterface::class)->listActive();

            return [
                'products' => $products->map(fn (\App\Models\Product $p) => [
                    'id' => $p->id,
                    'name' => $p->getTranslation('name', app()->getLocale()) ?? $p->name,
                ])->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Coupon form data failed', ['error' => $e->getMessage()]);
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
