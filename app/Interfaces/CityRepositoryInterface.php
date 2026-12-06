<?php

namespace App\Interfaces;

use App\Models\City;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface CityRepositoryInterface
{
    /**
     * All cities.
     *
     * @return Collection<int, City>
     */
    public function list(): Collection;

    /** Paginated cities for the index table. */
    public function paginate(array $filters): LengthAwarePaginator;

    /**
     * Search cities by name for lookup selects.
     *
     * @return Collection<int, City>
     */
    public function search(string $term, int $limit = 20): Collection;

    /**
     * Find a city or fail with a ModelNotFoundException.
     */
    public function find(int $id): City;

    /** Find a city by exact name, or null. */
    public function findByName(string $name): ?City;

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

    /**
     * Delete a city.
     */
    public function delete(int $id): bool;
}
