<?php

namespace App\Repositories;

use App\Interfaces\CouponRepositoryInterface;
use App\Models\ProductDiscount;

class CouponRepository implements CouponRepositoryInterface
{
    public function all(): array
    {
        return ProductDiscount::with('product')
            ->orderByDesc('start_date')
            ->get()
            ->map(fn (ProductDiscount $discount) => [
                'id' => $discount->id,
                'product_id' => $discount->product_id,
                'product_name' => $discount->product?->getTranslation('name', app()->getLocale()) ?? 'Unknown',
                'start_date' => $discount->start_date,
                'end_date' => $discount->end_date,
                'discount_type' => $discount->discount_type,
                'discount_value' => (float) $discount->discount_value,
            ])
            ->all();
    }

    public function find(int $id): ?array
    {
        $discount = ProductDiscount::with('product')->find($id);

        if (! $discount) {
            return null;
        }

        return [
            'id' => $discount->id,
            'product_id' => $discount->product_id,
            'product_name' => $discount->product?->getTranslation('name', app()->getLocale()) ?? 'Unknown',
            'start_date' => $discount->start_date,
            'end_date' => $discount->end_date,
            'discount_type' => $discount->discount_type,
            'discount_value' => (float) $discount->discount_value,
        ];
    }

    public function create(array $data): int
    {
        $discount = ProductDiscount::create([
            'product_id' => $data['product_id'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'discount_type' => $data['discount_type'],
            'discount_value' => $data['discount_value'],
        ]);

        return (int) $discount->id;
    }

    public function update(int $id, array $data): bool
    {
        $discount = ProductDiscount::find($id);

        if (! $discount) {
            return false;
        }

        return (bool) $discount->update([
            'product_id' => $data['product_id'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'discount_type' => $data['discount_type'],
            'discount_value' => $data['discount_value'],
        ]);
    }

    public function delete(int $id): bool
    {
        $discount = ProductDiscount::find($id);

        if (! $discount) {
            return false;
        }

        return (bool) $discount->delete();
    }
}
