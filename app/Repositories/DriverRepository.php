<?php

namespace App\Repositories;

use App\Enums\OrderStatus;
use App\Interfaces\DriverRepositoryInterface;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Collection;

class DriverRepository implements DriverRepositoryInterface
{
    public function list(): Collection
    {
        return User::where('type', 'driver')->get();
    }

    public function find(int $id): User
    {
        return User::findOrFail($id);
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
