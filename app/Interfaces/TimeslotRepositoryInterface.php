<?php

namespace App\Interfaces;

use App\Models\Timeslot;

interface TimeslotRepositoryInterface
{
    /** Persist a timeslot. */
    public function create(array $data): Timeslot;

    /** Update an existing timeslot or fail. */
    public function update(int $id, array $data): Timeslot;
}
