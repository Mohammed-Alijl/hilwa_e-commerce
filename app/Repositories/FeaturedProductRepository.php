<?php

namespace App\Repositories;

use App\Interfaces\FeaturedProductRepositoryInterface;
use App\Models\ProductFeatured;

class FeaturedProductRepository implements FeaturedProductRepositoryInterface
{
    public function all(): array
    {
        return ProductFeatured::with('product')
            ->orderBy('display_order')
            ->get()
            ->map(fn (ProductFeatured $featured) => [
                'id' => $featured->id,
                'product_id' => $featured->product_id,
                'product_name' => $featured->product?->getTranslation('name', app()->getLocale()) ?? 'Unknown',
                'start_at' => $featured->start_at,
                'end_at' => $featured->end_at,
                'display_order' => (int) $featured->display_order,
                'status' => (int) $featured->status,
            ])
            ->all();
    }

    public function find(int $id): ?array
    {
        $featured = ProductFeatured::with('product')->find($id);

        if (! $featured) {
            return null;
        }

        return [
            'id' => $featured->id,
            'product_id' => $featured->product_id,
            'product_name' => $featured->product?->getTranslation('name', app()->getLocale()) ?? 'Unknown',
            'start_at' => $featured->start_at,
            'end_at' => $featured->end_at,
            'display_order' => (int) $featured->display_order,
            'status' => (int) $featured->status,
        ];
    }

    public function create(array $data): int
    {
        $featured = ProductFeatured::create([
            'product_id' => $data['product_id'],
            'start_at' => $data['start_at'],
            'end_at' => $data['end_at'],
            'display_order' => $data['display_order'],
            'status' => $data['status'],
        ]);

        return (int) $featured->id;
    }

    public function update(int $id, array $data): bool
    {
        $featured = ProductFeatured::find($id);

        if (! $featured) {
            return false;
        }

        return (bool) $featured->update([
            'product_id' => $data['product_id'],
            'start_at' => $data['start_at'],
            'end_at' => $data['end_at'],
            'display_order' => $data['display_order'],
            'status' => $data['status'],
        ]);
    }

    public function delete(int $id): bool
    {
        $featured = ProductFeatured::find($id);

        if (! $featured) {
            return false;
        }

        return (bool) $featured->delete();
    }
}
