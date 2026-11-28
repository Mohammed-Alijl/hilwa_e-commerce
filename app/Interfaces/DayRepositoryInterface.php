<?php

namespace App\Interfaces;

use App\Models\Day;
use Illuminate\Support\Collection;

interface DayRepositoryInterface
{
    /** Get all delivery days. */
    public function list(): Collection;

    /** Find a day or fail. */
    public function find(int $id): Day;

    /** Update a day or fail. */
    public function update(int $id, array $data): Day;
}
