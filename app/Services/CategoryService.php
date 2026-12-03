<?php

namespace App\Services;

use App\Interfaces\CategoryRepositoryInterface;
use App\Interfaces\ImageServiceInterface;
use App\Interfaces\LanguageRepositoryInterface;
use App\Models\Category;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class CategoryService
{
    public function __construct(
        private CategoryRepositoryInterface $categories,
        private LanguageRepositoryInterface $languages,
        private ImageServiceInterface $images,
    ) {
    }

    public function list(): Collection
    {
        try {
            return $this->categories->getParentsCategories();
        } catch (Throwable $e) {
            Log::error('Category listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): Category
    {
        try {
            return $this->categories->find($id);
        } catch (Throwable $e) {
            Log::error('Category lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function active(): Collection
    {
        try {
            return $this->categories->getActiveCategories();
        } catch (Throwable $e) {
            Log::error('Active category lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function children(int $id): Collection
    {
        try {
            $this->categories->find($id);

            return $this->categories->getChildCategories($id);
        } catch (Throwable $e) {
            Log::error('Category children lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function editData(int $id): array
    {
        try {
            return [
                'category' => $this->categories->find($id),
                'categories' => $this->categories->getActiveCategories(),
                'languages' => $this->languages->getAll(),
            ];
        } catch (Throwable $e) {
            Log::error('Category edit lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): Category
    {
        $imageName = null;
        try {
            $fields = $this->categoryData($data, ['en' => $data['name']]);
            $fields['image'] = 'default.png';
            if (isset($data['image'])) {
                $fields['image'] = $imageName = $this->images->save($data['image'], 'img/categories');
            }

            return $this->categories->create($fields);
        } catch (Throwable $e) {
            Log::error('Category creation failed', ['error' => $e->getMessage()]);
            $this->discardImage($imageName);
            throw $e;
        }
    }

    public function update(int $id, array $data): Category
    {
        $imageName = null;
        $persisted = false;
        try {
            $category = $this->categories->find($id);
            $oldImage = $category->image;
            $fields = $this->translatedData($category, $data);
            if (isset($data['image'])) {
                $fields['image'] = $imageName = $this->images->save($data['image'], 'img/categories');
            }
            $category = DB::transaction(fn () => $this->updateTree($id, $fields));
            $persisted = true;
            if ($imageName !== null && $oldImage !== 'default.png') {
                $this->images->delete('img/categories/'.$oldImage);
            }

            return $category;
        } catch (Throwable $e) {
            Log::error('Category update failed', ['error' => $e->getMessage(), 'id' => $id]);
            if (! $persisted) {
                $this->discardImage($imageName);
            }
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            $category = $this->categories->find($id);
            if ($this->categories->hasChildren($id) || $this->categories->hasProducts($id)) {
                return false;
            }
            $deleted = $this->categories->delete($id);
            if ($deleted && $category->image !== 'default.png') {
                $this->images->delete('img/categories/'.$category->image);
            }

            return $deleted;
        } catch (Throwable $e) {
            Log::error('Category deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->categories->paginate($filters);
            $parentId = $filters['parent_category_id'] ?? null;

            return [
                'categories' => $page->appends($filters)->through(fn (Category $category): array => $this->categorySummary($category))->toArray(),
                'parent' => $parentId !== null ? $this->categorySummary($this->categories->find((int) $parentId)) : null,
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                    'parent_category_id' => $parentId !== null ? (int) $parentId : null,
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Category index data lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(?int $id = null): array
    {
        try {
            $data = [
                'categories' => $this->categories->getActiveCategories()->map(fn (Category $category): array => $this->categorySummary($category))->all(),
                'languages' => $this->languages->getAll()->map(fn ($language): array => [
                    'id' => $language->id,
                    'code' => $language->code,
                    'name' => $language->name,
                ])->all(),
            ];
            if ($id !== null) {
                $data['category'] = $this->categoryDetail($this->categories->find($id));
            }

            return $data;
        } catch (Throwable $e) {
            Log::error('Category form data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $category = $this->categories->find($id);

            return [
                'category' => $this->categoryDetail($category),
                'children' => $this->categories->getChildCategories($id)->map(fn (Category $child): array => $this->categorySummary($child))->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Category detail data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function languagesForCategory(int $languageId, int $categoryId): string
    {
        try {
            return $this->categories->find($categoryId)->getTranslation('name', $this->languages->find($languageId)->code);
        } catch (Throwable $e) {
            Log::error('Category translation lookup failed', ['error' => $e->getMessage(), 'category_id' => $categoryId, 'language_id' => $languageId]);
            throw $e;
        }
    }

    private function categorySummary(Category $category): array
    {
        return [
            'id' => $category->id,
            'name' => (string) $category->getTranslation('name', app()->getLocale()),
            'display_order' => (int) $category->display_order,
            'color_code' => (string) $category->color_code,
            'status' => (bool) $category->status,
            'image_url' => $category->image ? asset('img/categories/'.$category->image) : null,
            'parent_category_id' => $category->parent_category_id ?? null,
            'children_count' => (int) ($category->children_count ?? 0),
            'name_translations' => $category->getTranslations('name'),
        ];
    }

    private function categoryDetail(Category $category): array
    {
        return $this->categorySummary($category);
    }

    private function categoryData(array $data, array $translations): array
    {
        $fields = [
            'name' => $translations, 'display_order' => $data['display_order'],
            'color_code' => $data['color_code'], 'status' => $data['status'],
        ];
        if (array_key_exists('parent_category_id', $data)) {
            $fields['parent_category_id'] = $data['parent_category_id'] ?: null;
        }

        return $fields;
    }

    private function translatedData(Category $category, array $data): array
    {
        $translations = $category->getTranslations('name');
        $translations[$this->languages->find($data['language_id'])->code] = $data['name'];

        return $this->categoryData($data, $translations);
    }

    private function updateTree(int $id, array $data): Category
    {
        $category = $this->categories->update($id, $data);
        if (! $data['status']) {
            $this->disableDescendants($id);
        }

        return $category;
    }

    private function disableDescendants(int $id): void
    {
        foreach ($this->categories->getChildCategories($id) as $child) {
            $this->categories->update($child->id, ['status' => 0]);
            $this->disableDescendants($child->id);
        }
    }

    private function discardImage(?string $imageName): void
    {
        if ($imageName === null) {
            return;
        }
        try {
            $this->images->delete('img/categories/'.$imageName);
        } catch (Throwable $e) {
            // Preserve the write failure if cleanup also fails.
            Log::error('Category upload cleanup failed', ['error' => $e->getMessage(), 'image' => $imageName]);
        }
    }
}
