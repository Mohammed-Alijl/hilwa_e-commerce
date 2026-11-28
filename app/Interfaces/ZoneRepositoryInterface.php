<?php

namespace App\Interfaces;

use App\Models\Zone;
use Illuminate\Support\Collection;

interface ZoneRepositoryInterface
{
    /**
     * All zones.
     *
     * @return Collection<int, Zone>
     */
    public function list(): Collection;

    /**
     * Find a zone or fail with a ModelNotFoundException.
     */
    public function find(int $id): Zone;

    /**
     * Create a zone.
     */
    public function create(array $data): Zone;

    /**
     * Update a zone.
     */
    public function update(int $id, array $data): Zone;

    /**
     * Delete a zone.
     */
    public function delete(int $id): bool;

    /**
     * Active stores (form lookup data).
     */
    public function listActiveStores(): Collection;

    /**
     * All states (form lookup data).
     */
    public function listStates(): Collection;
}
