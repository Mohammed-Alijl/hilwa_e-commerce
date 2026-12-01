<?php

namespace App\Repositories;

use App\Enums\OrderStatus;
use App\Interfaces\DriverRepositoryInterface;
use App\Models\Order;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class DriverRepository implements DriverRepositoryInterface
{
    public function list(): Collection
    {
        return User::where('type', 'driver')->get();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return User::where('type', 'driver')
            ->with(['zone.city.state'])
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $like = '%'.$search.'%';

                $query->where(function (Builder $query) use ($like) {
                    $query->where('name', 'like', $like)
                        ->orWhere('email', 'like', $like)
                        ->orWhere('mobile_number', 'like', $like);
                });
            })
            ->orderByDesc('id')
            ->paginate((int) ($filters['per_page'] ?? 15));
    }

    public function find(int $id): User
    {
        return User::with(['zone.city.state'])->findOrFail($id);
    }

    public function create(array $data): User
    {
        // User guards `password`; the legacy repository assigned it directly.
        $driver = new User();
        $driver->forceFill($data)->save();

        return $driver;
    }

    public function update(int $id, array $data): User
    {
        $driver = $this->find($id);
        $driver->forceFill($data)->save();

        return $driver;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }

    public function presenceCounts(): array
    {
        $delivering = Order::where('status', OrderStatus::OutForDelivery->value)->whereNotNull('driver_id');

        return [
            'online' => User::where('type', 'driver')
                ->where('is_online', true)
                ->whereNotIn('id', (clone $delivering)->select('driver_id'))
                ->count(),
            'on_delivery' => (clone $delivering)->distinct()->count('driver_id'),
            'total' => User::where('type', 'driver')->count(),
        ];
    }
}
