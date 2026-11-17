<?php

namespace App\Interfaces;

use App\Models\State;

interface StateRepositoryInterface
{
    /**
     * Find a state or fail with a ModelNotFoundException.
     */
    public function find(int $id): State;

    /**
     * The state's cities as an id => name map.
     */
    public function citiesForState(int $id): array;
}
