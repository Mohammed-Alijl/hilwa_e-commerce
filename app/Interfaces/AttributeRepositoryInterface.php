<?php

namespace App\Interfaces;

use App\Models\Attribute;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface AttributeRepositoryInterface
{
    /** Paginate attributes with optional name search. */
    public function paginate(array $filters): LengthAwarePaginator;

    /** Find an attribute or fail. */
    public function find(int $id): Attribute;

    /** Persist an attribute with prepared translations. */
    public function create(array $data): Attribute;

    /** Update an attribute or fail. */
    public function update(int $id, array $data): Attribute;

    /** Delete an attribute or fail. */
    public function delete(int $id): bool;

    /** Get an attribute's values. */
    public function values(int $id): Collection;

    /** Whether the attribute has values. */
    public function hasValues(int $id): bool;

    /** Whether a product uses this attribute. */
    public function hasProducts(int $id): bool;

    /** Get active attributes for existing catalog callers. */
    public function getActiveAttributes(): Collection;
}
