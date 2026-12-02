<?php

namespace App\Interfaces;

use App\Models\Category;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface CategoryRepositoryInterface
{
    /** Find a category or fail. */
    public function find(int $id): Category;

    /** Paginate root categories with optional search. */
    public function paginate(array $filters): LengthAwarePaginator;

    /** Persist a prepared category. */
    public function create(array $data): Category;

    /** Update a category or fail. */
    public function update(int $id, array $data): Category;

    /** Delete a category or fail. */
    public function delete(int $id): bool;

    /** Get root categories. */
    public function getParentsCategories(): Collection;

    /** Get direct children. */
    public function getChildCategories(int $id): Collection;

    /** Get active categories for forms and existing product callers. */
    public function getActiveCategories(): Collection;

    /** Whether the category has direct children. */
    public function hasChildren(int $id): bool;

    /** Whether products use this category. */
    public function hasProducts(int $id): bool;
}
