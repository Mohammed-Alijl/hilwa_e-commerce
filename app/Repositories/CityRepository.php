<?php

namespace App\Repositories;

use App\Interfaces\CityRepositoryInterface;
use App\Models\City;
use Illuminate\Support\Collection;

class CityRepository implements CityRepositoryInterface
{
    public function list(): Collection
    {
        return City::get();
    }

    public function find(int $id): City
    {
        return City::findOrFail($id);
    }

    public function findByName(string $name): ?City
    {
        return City::where('name', $name)->first();
    }

    public function create(array $data): City
    {
        $city = new City();
        $city->name = $data['name'];
        $city->state_id = $data['state_id'];
        $city->save();

        return $city;
    }

    public function update(int $id, array $data): City
    {
        $city = City::findOrFail($id);
        $city->name = $data['name'];
        $city->state_id = $data['state_id'];
        $city->save();

        return $city;
    }

    public function activeZonesForCity(int $id): array
    {
        return $this->find($id)->zones->where('status', 1)->pluck('name', 'id')->all();
    }

    public function delete(int $id): bool
    {
        $city = $this->find($id);

        return (bool) $city->delete();
    }
}
