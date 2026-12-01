<?php

namespace App\Interfaces;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface DriverRepositoryInterface
{
    /** Get all drivers. */
    public function list(): Collection;

    /** Paginate drivers with optional search. */
    public function paginate(array $filters): LengthAwarePaginator;

    /** Find a user or fail. */
    public function find(int $id): User;

    /** Persist a prepared driver. */
    public function create(array $data): User;

    /** Update a driver or fail. */
    public function update(int $id, array $data): User;

    /** Delete a driver or fail. */
    public function delete(int $id): bool;

    /** Driver presence split, counted once per driver: delivering drivers are not also online. */
    public function presenceCounts(): array;
}
