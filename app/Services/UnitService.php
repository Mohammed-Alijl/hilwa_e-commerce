<?php

namespace App\Services;

use App\Interfaces\UnitRepositoryInterface;
use App\Models\Unit;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Throwable;

class UnitService
{
    public function __construct(private UnitRepositoryInterface $units)
    {
    }

    public function list(): Collection
    {
        try {
            return $this->units->list();
        } catch (Throwable $e) {
            Log::error('Unit listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function listLanguages(): Collection
    {
        try {
            return $this->units->listLanguages();
        } catch (Throwable $e) {
            Log::error('Unit form languages lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function create(array $data): Unit
    {
        try {
            return $this->units->create($data);
        } catch (Throwable $e) {
            Log::error('Unit creation failed', ['error' => $e->getMessage(), 'data' => $data]);
            throw $e;
        }
    }

    public function update(int $id, array $data): Unit
    {
        try {
            $languageCode = $this->units->languageCode($data['language_id']);

            return $this->units->update($id, $languageCode, $data['name']);
        } catch (Throwable $e) {
            Log::error('Unit update failed', ['error' => $e->getMessage(), 'id' => $id, 'data' => $data]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            // Business rule: a unit in use by products must not be deleted.
            if ($this->units->hasProducts($id)) {
                return false;
            }

            return $this->units->delete($id);
        } catch (Throwable $e) {
            Log::error('Unit deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function languagesForUnit(int $languageId, int $unitId): ?string
    {
        try {
            return $this->units->getTranslation($languageId, $unitId);
        } catch (Throwable $e) {
            Log::error('Unit translation lookup failed', ['error' => $e->getMessage(), 'language_id' => $languageId, 'unit_id' => $unitId]);
            throw $e;
        }
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->units->paginate($filters);

            return [
                'units' => $page->appends($filters)->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
                'languages' => $this->units->listLanguages()->map(fn ($language): array => [
                    'id' => $language->id,
                    'code' => $language->code,
                    'name' => $language->name,
                ])->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Unit index data lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(?int $id = null): array
    {
        try {
            $data = [
                'languages' => $this->units->listLanguages()->map(fn ($language): array => [
                    'id' => $language->id,
                    'code' => $language->code,
                    'name' => $language->name,
                ])->all(),
            ];
            if ($id !== null) {
                $data['unit'] = $this->unitDetail($this->units->find($id));
            }

            return $data;
        } catch (Throwable $e) {
            Log::error('Unit form data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $unit = $this->units->find($id);

            return [
                'unit' => $this->unitDetail($unit),
            ];
        } catch (Throwable $e) {
            Log::error('Unit detail data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function unitSummary(Unit $unit): array
    {
        return [
            'id' => $unit->id,
            'name' => (string) $unit->getTranslation('name', app()->getLocale()),
            'name_translations' => $unit->getTranslations('name'),
        ];
    }

    private function unitDetail(Unit $unit): array
    {
        return $this->unitSummary($unit);
    }
}
