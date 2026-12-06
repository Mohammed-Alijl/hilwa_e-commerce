<?php

namespace App\Interfaces;

use App\Models\Store;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface StoreRepositoryInterface
{
    /** Get all stores. */
    public function list(): Collection;

    /** Paginated stores for the index table. */
    public function paginate(array $filters): LengthAwarePaginator;

    /** Find a store or fail. */
    public function find(int $id): Store;

    /** Persist a store with prepared translations. */
    public function create(array $data): Store;

    /** Update a store or fail. */
    public function update(int $id, array $data): Store;

    /** Delete a store or fail. */
    public function delete(int $id): bool;

    /** Whether delivery zones use this store. */
    public function hasZones(int $id): bool;

    /** Get active stores. */
    public function getActiveStores(): Collection;
}
