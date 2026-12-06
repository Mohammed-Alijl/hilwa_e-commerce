<?php

namespace App\Repositories;

use App\Interfaces\ZoneRepositoryInterface;
use App\Models\State;
use App\Models\Store;
use App\Models\Zone;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class ZoneRepository implements ZoneRepositoryInterface
{
    public function list(): Collection
    {
        return Zone::with(['city', 'store'])->get();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return Zone::with(['city', 'store'])
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('name', 'like', '%'.$search.'%')
                        ->orWhereHas('city', fn (Builder $city) => $city->where('name', 'like', '%'.$search.'%'))
                        ->orWhereHas('store', fn (Builder $store) => $store->where('name', 'like', '%'.$search.'%'));
                });
            })
            ->latest('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (Zone $zone): array => [
                'id' => $zone->id,
                'name' => $zone->name,
                'city_id' => $zone->city_id,
                'city_name' => $zone->city?->name ?? '',
                'store_id' => $zone->store_id,
                'store_name' => $zone->store?->name ?? '',
                'status' => (bool) $zone->status,
                'postal_codes' => $zone->postal_codes,
            ]);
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
        $zone = $this->find($id);

        return (bool) $zone->delete();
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
