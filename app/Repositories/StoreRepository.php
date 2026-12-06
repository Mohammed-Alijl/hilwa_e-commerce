<?php

namespace App\Repositories;

use App\Interfaces\StoreRepositoryInterface;
use App\Models\Store;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class StoreRepository implements StoreRepositoryInterface
{
    public function list(): Collection
    {
        return Store::get();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return Store::query()
            ->when($filters['search'] ?? null, function ($query, string $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', '%'.$search.'%')
                        ->orWhere('email', 'like', '%'.$search.'%')
                        ->orWhere('mobile_number', 'like', '%'.$search.'%');
                });
            })
            ->latest('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (Store $store): array => [
                'id' => $store->id,
                'name' => $store->name,
                'email' => $store->email,
                'mobile_number' => $store->mobile_number,
                'open_time' => $store->open_time,
                'close_time' => $store->close_time,
                'zip_code' => $store->zip_code,
                'status' => (bool) $store->status,
                'city_id' => $store->city_id,
            ]);
    }

    public function find(int $id): Store
    {
        return Store::findOrFail($id);
    }

    public function create(array $data): Store
    {
        return Store::create($data);
    }

    public function update(int $id, array $data): Store
    {
        $store = $this->find($id);
        $store->update($data);

        return $store;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }

    public function hasZones(int $id): bool
    {
        return $this->find($id)->zones()->exists();
    }

    public function getActiveStores(): Collection
    {
        return Store::where('status', 1)->get();
    }
}
