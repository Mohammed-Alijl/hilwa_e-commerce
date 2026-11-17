<?php

namespace App\Repositories;

use App\Interfaces\TimeslotRepositoryInterface;
use App\Models\Timeslot;

class TimeslotRepository implements TimeslotRepositoryInterface
{
    public function create(array $data): Timeslot
    {
        return Timeslot::create($data);
    }

    public function update(int $id, array $data): Timeslot
    {
        $timeslot = Timeslot::findOrFail($id);
        $timeslot->update($data);

        return $timeslot;
    }
}
