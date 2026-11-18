<?php

namespace App\Interfaces;

use App\Models\CustomerAddress;
use Illuminate\Support\Collection;

interface CustomerAddressRepositoryInterface
{
    /** Get all addresses. */
    public function list(): Collection;

    /** Find an address or fail. */
    public function find(int $id): CustomerAddress;

    /** Persist an address. */
    public function create(array $data): CustomerAddress;

    /** Update an address or fail. */
    public function update(int $id, array $data): CustomerAddress;

    /** Delete an address or fail. */
    public function delete(int $id): bool;
}
