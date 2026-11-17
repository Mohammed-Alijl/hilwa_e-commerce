<?php

namespace App\Interfaces;

use App\Models\City;
use Illuminate\Support\Collection;

interface CityRepositoryInterface
{
    /**
     * All cities.
     *
     * @return Collection<int, City>
     */
    public function list(): Collection;

    /**
     * Find a city or fail with a ModelNotFoundException.
     */
    public function find(int $id): City;

    /**
     * Create a city.
     */
    public function create(array $data): City;

    /**
     * Update a city.
     */
    public function update(int $id, array $data): City;

    /**
     * The city's active zones as an id => name map.
     */
    public function activeZonesForCity(int $id): array;
}
