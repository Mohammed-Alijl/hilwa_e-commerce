<?php

namespace App\Interfaces;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface ReturnRequestRepositoryInterface
{
    public function pendingCount(): int;

    public function paginate(array $filters): LengthAwarePaginator;

    public function find(int $id): ?array;

    public function create(array $data): int;

    public function update(int $id, array $data): bool;

    public function delete(int $id): bool;
}
