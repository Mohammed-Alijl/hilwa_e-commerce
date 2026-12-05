<?php

namespace App\Services;

use App\Interfaces\AttributeRepositoryInterface;
use App\Interfaces\LanguageRepositoryInterface;
use App\Models\Attribute;
use Illuminate\Support\Facades\Log;
use Throwable;

class AttributeService
{
    public function __construct(
        private AttributeRepositoryInterface $attributes,
        private LanguageRepositoryInterface $languages,
    ) {
    }

    public function showData(int $id): array
    {
        try {
            $attribute = $this->attributes->find($id);

            return [
                'attribute' => $this->attributeDetail($attribute),
                'values' => $this->attributes->values($id)->map(fn ($value): array => $this->valueSummary($value))->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Attribute detail data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function editData(int $id): array
    {
        try {
            return ['attribute' => $this->attributes->find($id), 'languages' => $this->languages->getAll()];
        } catch (Throwable $e) {
            Log::error('Attribute edit lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): Attribute
    {
        try {
            $data['name'] = ['en' => $data['name']];
            $data['frontend_type'] = $data['frontend_type'] ?? null;
            unset($data['language_id']);

            return $this->attributes->create($data);
        } catch (Throwable $e) {
            Log::error('Attribute creation failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function update(int $id, array $data): Attribute
    {
        try {
            $attribute = $this->attributes->find($id);
            $language = $this->languages->find($data['language_id']);
            $translations = $attribute->getTranslations('name');
            $translations[$language->code] = $data['name'];
            $data['name'] = $translations;
            unset($data['language_id']);
            $type = $data['frontend_type'] ?? null;
            if ($attribute->frontend_type !== $type && $this->attributes->hasValues($id)
                && ! (in_array($attribute->frontend_type, ['menu', 'list'], true) && in_array($type, ['menu', 'list'], true))) {
                $type = $attribute->frontend_type;
            }
            $data['frontend_type'] = $type;

            return $this->attributes->update($id, $data);
        } catch (Throwable $e) {
            Log::error('Attribute update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            if ($this->attributes->hasProducts($id)) {
                return false;
            }

            return $this->attributes->delete($id);
        } catch (Throwable $e) {
            Log::error('Attribute deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function valuesForAttribute(int $id): array
    {
        try {
            return $this->attributes->values($id)->pluck('name', 'id')->all();
        } catch (Throwable $e) {
            Log::error('Attribute values lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function languagesForAttribute(int $languageId, int $attributeId): string
    {
        try {
            return $this->attributes->find($attributeId)->getTranslation('name', $this->languages->find($languageId)->code);
        } catch (Throwable $e) {
            Log::error('Attribute translation lookup failed', ['error' => $e->getMessage(), 'attribute_id' => $attributeId, 'language_id' => $languageId]);
            throw $e;
        }
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->attributes->paginate($filters);

            return [
                'attributes' => $page->appends($filters)->through(fn (Attribute $attribute): array => $this->attributeRow($attribute))->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Attribute index data lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(?int $id = null): array
    {
        try {
            $data = [
                'languages' => $this->languages->getAll()->map(fn ($language): array => [
                    'id' => $language->id,
                    'code' => $language->code,
                    'name' => $language->name,
                ])->all(),
            ];
            if ($id !== null) {
                $data['attribute'] = $this->attributeRow($this->attributes->find($id));
            } else {
                $data['attribute'] = null;
            }

            return $data;
        } catch (Throwable $e) {
            Log::error('Attribute form data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function attributeSummary(Attribute $attribute): array
    {
        return [
            'id' => $attribute->id,
            'name' => (string) $attribute->getTranslation('name', app()->getLocale()),
            'display_order' => (int) $attribute->display_order,
            'frontend_type' => (string) $attribute->frontend_type,
            'status' => (bool) $attribute->status,
        ];
    }

    private function attributeDetail(Attribute $attribute): array
    {
        return array_merge($this->attributeSummary($attribute), [
            'name_translations' => $attribute->getTranslations('name'),
        ]);
    }

    private function attributeRow(Attribute $attribute): array
    {
        return array_merge($this->attributeDetail($attribute), [
            'values' => $attribute->values->map(fn ($value): array => $this->valueSummary($value))->all(),
        ]);
    }

    private function valueSummary($value): array
    {
        return [
            'id' => $value->id,
            'name' => (string) $value->name,
            'frontend_type_value' => (string) $value->frontend_type_value,
        ];
    }
}
