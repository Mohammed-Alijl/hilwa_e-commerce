<?php

namespace App\Repositories;

use App\Interfaces\StoreRepositoryInterface;
use App\Models\Store;
use Illuminate\Support\Collection;

class StoreRepository implements StoreRepositoryInterface
{
    public function list(): Collection
    {
        return Store::get();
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
