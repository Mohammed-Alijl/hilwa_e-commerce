<?php

namespace App\Interfaces;

use App\Models\Unit;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface UnitRepositoryInterface
{
    /**
     * All units.
     *
     * @return Collection<int, Unit>
     */
    public function list(): Collection;

    /** Paginated units for the index table. */
    public function paginate(array $filters): LengthAwarePaginator;

    /**
     * Find a unit or fail with a ModelNotFoundException.
     */
    public function find(int $id): Unit;

    /**
     * Create a unit with an English name translation.
     */
    public function create(array $data): Unit;

    /**
     * Set the unit name translation for the given language code.
     */
    public function update(int $id, string $languageCode, string $name): Unit;

    /**
     * Delete a unit.
     */
    public function delete(int $id): bool;

    /**
     * Whether any product uses this unit.
     */
    public function hasProducts(int $id): bool;

    /**
     * The unit name translation for the given language, or null when absent.
     */
    public function getTranslation(int $languageId, int $unitId): ?string;

    /**
     * All languages (form lookup data).
     */
    public function listLanguages(): Collection;

    /**
     * The code of the language with the given id.
     */
    public function languageCode(int $languageId): string;
}
