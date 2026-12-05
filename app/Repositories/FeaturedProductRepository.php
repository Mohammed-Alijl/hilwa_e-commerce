<?php

namespace App\Repositories;

use App\Interfaces\FeaturedProductRepositoryInterface;
use App\Models\ProductFeatured;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class FeaturedProductRepository implements FeaturedProductRepositoryInterface
{
    public function paginate(array $filters): LengthAwarePaginator
    {
        return ProductFeatured::with('product')
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->whereHas('product', fn (Builder $product) => $product
                    ->where('name', 'like', '%'.$search.'%'));
            })
            ->orderBy('display_order')
            ->orderBy('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (ProductFeatured $featured): array => $this->row($featured));
    }

    public function find(int $id): ?array
    {
        $featured = ProductFeatured::with('product')->find($id);

        return $featured ? $this->row($featured) : null;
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

    /** @return array<string, mixed> */
    private function row(ProductFeatured $featured): array
    {
        return [
            'id' => $featured->id,
            'product_id' => $featured->product_id,
            'product_name' => $featured->product?->getTranslation('name', app()->getLocale()) ?? 'Unknown',
            'start_at' => $featured->start_at,
            'end_at' => $featured->end_at,
            'display_order' => (int) $featured->display_order,
            'status' => (bool) $featured->status,
        ];
    }
}
