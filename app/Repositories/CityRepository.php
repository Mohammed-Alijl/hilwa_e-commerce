<?php

namespace App\Repositories;

use App\Interfaces\CityRepositoryInterface;
use App\Models\City;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class CityRepository implements CityRepositoryInterface
{
    public function list(): Collection
    {
        return City::with('state')->get();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return City::with('state')
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('name', 'like', '%'.$search.'%')
                        ->orWhereHas('state', fn (Builder $state) => $state->where('name', 'like', '%'.$search.'%'));
                });
            })
            ->latest('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (City $city): array => [
                'id' => $city->id,
                'name' => $city->name,
                'state_id' => $city->state_id,
                'state_name' => $city->state?->name ?? '',
            ]);
    }

    public function search(string $term, int $limit = 20): Collection
    {
        return City::query()
            ->when($term !== '', fn (Builder $query) => $query->where('name', 'like', '%'.$term.'%'))
            ->orderBy('name')
            ->limit($limit)
            ->get(['id', 'name']);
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
