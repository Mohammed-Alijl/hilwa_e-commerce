<?php

namespace App\Repositories;

use App\Interfaces\StateRepositoryInterface;
use App\Models\State;
use Illuminate\Support\Collection;

class StateRepository implements StateRepositoryInterface
{
    public function list(): Collection
    {
        return State::get();
    }

    public function find(int $id): State
    {
        return State::findOrFail($id);
    }

    public function findByName(string $name): ?State
    {
        return State::where('name', $name)->first();
    }

    public function citiesForState(int $id): array
    {
        return $this->find($id)->cities->pluck('name', 'id')->all();
    }
}
