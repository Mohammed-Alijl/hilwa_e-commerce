<?php

namespace App\Interfaces;

use App\Models\User;
use Illuminate\Support\Collection;

interface CustomerRepositoryInterface
{
    /** Get all customers. */
    public function list(): Collection;

    /** Find a user or fail. */
    public function find(int $id): User;

    /** Persist a prepared customer. */
    public function create(array $data): User;

    /** Update a customer or fail. */
    public function update(int $id, array $data): User;

    /** Delete a customer or fail. */
    public function delete(int $id): bool;
}
