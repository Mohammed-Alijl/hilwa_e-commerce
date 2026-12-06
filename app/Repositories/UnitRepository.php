<?php

namespace App\Repositories;

use App\Interfaces\UnitRepositoryInterface;
use App\Models\Language;
use App\Models\Unit;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class UnitRepository implements UnitRepositoryInterface
{
    public function list(): Collection
    {
        return Unit::get();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return Unit::query()
            ->when($filters['search'] ?? null, function ($query, string $search) {
                $query->where('name', 'like', '%'.$search.'%');
            })
            ->orderBy('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (Unit $unit): array => [
                'id' => $unit->id,
                'name' => $unit->name,
                'name_translations' => $unit->getTranslations('name'),
            ]);
    }

    public function find(int $id): Unit
    {
        return Unit::findOrFail($id);
    }

    public function create(array $data): Unit
    {
        $unit = new Unit();
        $unit->setTranslation('name', 'en', $data['name']);
        $unit->save();

        return $unit;
    }

    public function update(int $id, string $languageCode, string $name): Unit
    {
        $unit = Unit::findOrFail($id);
        $unit->setTranslation('name', $languageCode, $name);
        $unit->save();

        return $unit;
    }

    public function delete(int $id): bool
    {
        return (bool) Unit::findOrFail($id)->delete();
    }

    public function hasProducts(int $id): bool
    {
        return Unit::findOrFail($id)->products()->exists();
    }

    public function getTranslation(int $languageId, int $unitId): ?string
    {
        $language = Language::findOrFail($languageId);

        return $this->find($unitId)->getTranslation('name', $language->code);
    }

    public function listLanguages(): Collection
    {
        return Language::get();
    }

    public function languageCode(int $languageId): string
    {
        return Language::findOrFail($languageId)->code;
    }
}
