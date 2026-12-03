<?php

namespace App\Repositories;

use App\Interfaces\CategoryRepositoryInterface;
use App\Models\Category;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class CategoryRepository implements CategoryRepositoryInterface
{
    public function find(int $id): Category
    {
        return Category::findOrFail($id);
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return Category::withCount(['childCategories as children_count'])
            ->when(
                isset($filters['parent_category_id']),
                fn (Builder $query) => $query->where('parent_category_id', $filters['parent_category_id']),
                fn (Builder $query) => $query->whereNull('parent_category_id'),
            )
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where('name', 'like', '%'.$search.'%');
            })
            ->orderBy('id')
            ->paginate((int) ($filters['per_page'] ?? 15));
    }

    public function create(array $data): Category
    {
        return Category::create($data);
    }

    public function update(int $id, array $data): Category
    {
        $category = $this->find($id);
        $category->update($data);

        return $category;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->find($id)->delete();
    }

    public function getParentsCategories(): Collection
    {
        return Category::where('parent_category_id', null)->get();
    }

    public function getChildCategories(int $id): Collection
    {
        return Category::withCount(['childCategories as children_count'])->where('parent_category_id', $id)->get();
    }

    public function getActiveCategories(): Collection
    {
        return Category::where('status', 1)->get();
    }

    public function hasChildren(int $id): bool
    {
        return Category::where('parent_category_id', $id)->exists();
    }

    public function hasProducts(int $id): bool
    {
        return $this->find($id)->products()->exists();
    }
}
