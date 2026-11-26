<?php

namespace App\Interfaces;

interface ReturnRequestRepositoryInterface
{
    /** Count return requests still awaiting a decision. */
    public function pendingCount(): int;

    /** All return requests. */
    public function all(): array;

    /** Find a return request or return null. */
    public function find(int $id): ?array;

    /** Create a return request. */
    public function create(array $data): int;

    /** Update a return request. */
    public function update(int $id, array $data): bool;

    /** Delete a return request. */
    public function delete(int $id): bool;
}
