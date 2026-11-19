<?php

namespace App\Services;

use App\Interfaces\AttributeRepositoryInterface;
use App\Interfaces\LanguageRepositoryInterface;
use App\Models\Attribute;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Throwable;

class AttributeService
{
    public function __construct(
        private AttributeRepositoryInterface $attributes,
        private LanguageRepositoryInterface $languages,
    ) {
    }

    public function list(): Collection
    {
        try {
            return $this->attributes->list();
        } catch (Throwable $e) {
            Log::error('Attribute listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            return ['attribute' => $this->attributes->find($id), 'values' => $this->attributes->values($id)];
        } catch (Throwable $e) {
            Log::error('Attribute lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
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
}
