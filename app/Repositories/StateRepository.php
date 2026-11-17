<?php

namespace App\Repositories;

use App\Interfaces\StateRepositoryInterface;
use App\Models\State;

class StateRepository implements StateRepositoryInterface
{
    public function find(int $id): State
    {
        return State::findOrFail($id);
    }

    public function citiesForState(int $id): array
    {
        return $this->find($id)->cities->pluck('name', 'id')->all();
    }
}
