<?php

namespace App\Interfaces;

use App\Models\State;
use Illuminate\Support\Collection;

interface StateRepositoryInterface
{
    /**
     * All states.
     *
     * @return Collection<int, State>
     */
    public function list(): Collection;

    /**
     * Find a state or fail with a ModelNotFoundException.
     */
    public function find(int $id): State;

    /** Find a state by exact name, or null. */
    public function findByName(string $name): ?State;

    /**
     * The state's cities as an id => name map.
     */
    public function citiesForState(int $id): array;
}
