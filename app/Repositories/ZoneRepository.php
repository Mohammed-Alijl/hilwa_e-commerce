<?php

namespace App\Repositories;

use App\Interfaces\ZoneRepositoryInterface;
use App\Models\State;
use App\Models\Store;
use App\Models\Zone;
use Illuminate\Support\Collection;

class ZoneRepository implements ZoneRepositoryInterface
{
    public function list(): Collection
    {
        return Zone::get();
    }

    public function find(int $id): Zone
    {
        return Zone::findOrFail($id);
    }

    public function create(array $data): Zone
    {
        $zone = new Zone();
        $zone->name = $data['name'];
        $zone->city_id = $data['city_id'];
        $zone->status = $data['status'];
        $zone->store_id = $data['store_id'];
        $zone->postal_codes = $data['postal_codes'];
        $zone->save();

        return $zone;
    }

    public function update(int $id, array $data): Zone
    {
        $zone = Zone::findOrFail($id);
        $zone->name = $data['name'];
        $zone->city_id = $data['city_id'];
        $zone->status = $data['status'];
        $zone->store_id = $data['store_id'];
        $zone->postal_codes = $data['postal_codes'];
        $zone->save();

        return $zone;
    }

    public function delete(int $id): bool
    {
        return (bool) Zone::findOrFail($id)->delete();
    }

    public function listActiveStores(): Collection
    {
        return Store::where('status', 1)->get();
    }

    public function listStates(): Collection
    {
        return State::get();
    }
}
