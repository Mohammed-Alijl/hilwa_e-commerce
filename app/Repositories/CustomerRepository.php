<?php

namespace App\Repositories;

use App\Interfaces\CustomerRepositoryInterface;
use App\Models\Order;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class CustomerRepository implements CustomerRepositoryInterface
{
    public function list(): Collection
    {
        return User::where('type', 'customer')->get();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return User::where('type', 'customer')
            ->with(['addresses.city.state', 'addresses.addressType'])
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
        return User::with(['addresses.city.state', 'addresses.addressType'])->findOrFail($id);
    }

    public function create(array $data): User
    {
        // User guards `password`; the legacy repository assigned it directly.
        $customer = new User();
        $customer->forceFill($data)->save();

        return $customer;
    }

    public function update(int $id, array $data): User
    {
        $customer = $this->find($id);
        $customer->forceFill($data)->save();

        return $customer;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }

    public function hasOrders(int $id): bool
    {
        return Order::where('customer_id', $id)->exists();
    }
}
