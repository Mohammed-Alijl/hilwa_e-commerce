<?php

namespace App\Repositories;

use App\Interfaces\CouponRepositoryInterface;
use App\Models\Coupon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class CouponRepository implements CouponRepositoryInterface
{
    public function paginate(array $filters): LengthAwarePaginator
    {
        return Coupon::with('product')
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('code', 'like', '%'.$search.'%')
                        ->orWhereHas('product', fn (Builder $product) => $product->where('name', 'like', '%'.$search.'%'));
                });
            })
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (Coupon $coupon): array => $this->row($coupon));
    }

    public function find(int $id): ?array
    {
        $coupon = Coupon::with('product')->find($id);

        return $coupon ? $this->row($coupon) : null;
    }

    public function create(array $data): int
    {
        return (int) Coupon::create($data)->id;
    }

    public function update(int $id, array $data): bool
    {
        $coupon = Coupon::find($id);

        if (! $coupon) {
            return false;
        }

        return (bool) $coupon->update($data);
    }

    public function delete(int $id): bool
    {
        $coupon = Coupon::find($id);

        if (! $coupon) {
            return false;
        }

        return (bool) $coupon->delete();
    }

    /** @return array<string, mixed> */
    private function row(Coupon $coupon): array
    {
        return [
            'id' => $coupon->id,
            'code' => $coupon->code,
            'product_id' => $coupon->product_id,
            'product_name' => $coupon->product?->getTranslation('name', app()->getLocale()) ?? 'Unknown',
            'start_date' => $coupon->start_date,
            'end_date' => $coupon->end_date,
            'discount_type' => $coupon->discount_type,
            'discount_value' => (float) $coupon->discount_value,
        ];
    }
}
