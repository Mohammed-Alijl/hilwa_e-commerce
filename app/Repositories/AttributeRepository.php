<?php

namespace App\Repositories;

use App\Interfaces\AttributeRepositoryInterface;
use App\Models\Attribute;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class AttributeRepository implements AttributeRepositoryInterface
{
    public function paginate(array $filters): LengthAwarePaginator
    {
        return Attribute::query()
            ->with('values')
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where('name', 'like', '%'.$search.'%');
            })
            ->orderBy('id')
            ->paginate((int) ($filters['per_page'] ?? 15));
    }

    public function find(int $id): Attribute
    {
        return Attribute::findOrFail($id);
    }

    public function create(array $data): Attribute
    {
        return Attribute::create($data);
    }

    public function update(int $id, array $data): Attribute
    {
        $attribute = $this->find($id);
        $attribute->update($data);

        return $attribute;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }

    public function values(int $id): Collection
    {
        return $this->find($id)->values;
    }

    public function hasValues(int $id): bool
    {
        return $this->find($id)->values()->exists();
    }

    public function hasProducts(int $id): bool
    {
        return $this->find($id)->products()->exists();
    }

    public function getActiveAttributes(): Collection
    {
        return Attribute::with('values')->where('status', 1)->get();
    }
}
