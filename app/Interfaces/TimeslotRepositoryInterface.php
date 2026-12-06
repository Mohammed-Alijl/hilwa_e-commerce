<?php

namespace App\Interfaces;

use App\Models\Timeslot;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface TimeslotRepositoryInterface
{
    public function paginate(array $filters): LengthAwarePaginator;

    public function find(int $id): Timeslot;

    public function create(array $data): Timeslot;

    public function update(int $id, array $data): Timeslot;

    public function delete(int $id): bool;
}
