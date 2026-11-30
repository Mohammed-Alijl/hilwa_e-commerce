<?php

namespace App\Interfaces;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface CustomerRepositoryInterface
{
    /** Get all customers. */
    public function list(): Collection;

    /**
     * Paginate customers filtered by free-text search.
     *
     * @param  array{search?: string, per_page?: int}  $filters
     */
    public function paginate(array $filters): LengthAwarePaginator;

    /** Find a user or fail. */
    public function find(int $id): User;

    /** Persist a prepared customer. */
    public function create(array $data): User;

    /** Update a customer or fail. */
    public function update(int $id, array $data): User;

    /** Delete a customer or fail. */
    public function delete(int $id): bool;

    /** Whether the customer has any orders referencing them. */
    public function hasOrders(int $id): bool;
}
