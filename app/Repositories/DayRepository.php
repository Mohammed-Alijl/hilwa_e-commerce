<?php

namespace App\Repositories;

use App\Interfaces\DayRepositoryInterface;
use App\Models\Day;
use Illuminate\Support\Collection;

class DayRepository implements DayRepositoryInterface
{
    public function list(): Collection
    {
        return Day::get();
    }

    public function find(int $id): Day
    {
        return Day::findOrFail($id);
    }

    public function update(int $id, array $data): Day
    {
        $day = $this->find($id);
        $day->update($data);

        return $day;
    }
}
