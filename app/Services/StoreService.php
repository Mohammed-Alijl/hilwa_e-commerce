<?php

namespace App\Services;

use App\Interfaces\LanguageRepositoryInterface;
use App\Interfaces\StateRepositoryInterface;
use App\Interfaces\StoreRepositoryInterface;
use App\Models\Language;
use App\Models\Store;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Throwable;

class StoreService
{
    public function __construct(
        private StoreRepositoryInterface $stores,
        private LanguageRepositoryInterface $languages,
        private StateRepositoryInterface $states,
    ) {
    }

    public function list(): Collection
    {
        try {
            return $this->stores->list();
        } catch (Throwable $e) {
            Log::error('Store listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): Store
    {
        try {
            return $this->stores->find($id);
        } catch (Throwable $e) {
            Log::error('Store lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function states(): Collection
    {
        try {
            return $this->states->list();
        } catch (Throwable $e) {
            Log::error('Store state lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function editData(int $id): array
    {
        try {
            return [
                'store' => $this->stores->find($id),
                'languages' => $this->languages->getAll(),
                'states' => $this->states->list(),
            ];
        } catch (Throwable $e) {
            Log::error('Store edit lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): Store
    {
        try {
            $data['name'] = ['en' => $data['name']];
            unset($data['language_id']);

            return $this->stores->create($data);
        } catch (Throwable $e) {
            Log::error('Store creation failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function update(int $id, array $data): Store
    {
        try {
            $store = $this->stores->find($id);
            $translations = $store->getTranslations('name');
            $translations[$this->languages->find($data['language_id'])->code] = $data['name'];
            $data['name'] = $translations;
            unset($data['language_id']);

            return $this->stores->update($id, $data);
        } catch (Throwable $e) {
            Log::error('Store update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            if ($this->stores->hasZones($id)) {
                return false;
            }

            return $this->stores->delete($id);
        } catch (Throwable $e) {
            Log::error('Store deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function languagesForStore(int $languageId, int $storeId): string
    {
        try {
            return $this->stores->find($storeId)->getTranslation('name', $this->languages->find($languageId)->code);
        } catch (Throwable $e) {
            Log::error('Store translation lookup failed', ['error' => $e->getMessage(), 'store_id' => $storeId, 'language_id' => $languageId]);
            throw $e;
        }
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->stores->paginate($filters);

            return [
                'stores' => $page->appends($filters)->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Store index data lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(?int $id = null): array
    {
        try {
            $data = [
                'languages' => $this->languages->getAll()->map(fn (Language $language): array => [
                    'id' => $language->id,
                    'code' => (string) $language->code,
                    'name' => (string) $language->name,
                ])->all(),
                'states' => $this->states->list()->map(fn ($state): array => [
                    'id' => $state->id,
                    'name' => (string) $state->name,
                ])->all(),
            ];
            if ($id !== null) {
                $data['store'] = $this->storeDetail($this->stores->find($id));
            }

            return $data;
        } catch (Throwable $e) {
            Log::error('Store form data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $store = $this->stores->find($id);

            return [
                'store' => $this->storeDetail($store),
            ];
        } catch (Throwable $e) {
            Log::error('Store detail data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function storeSummary(Store $store): array
    {
        return [
            'id' => $store->id,
            'name' => (string) $store->getTranslation('name', app()->getLocale()),
            'email' => (string) $store->email,
            'mobile_number' => (string) $store->mobile_number,
            'open_time' => (string) $store->open_time,
            'close_time' => (string) $store->close_time,
            'zip_code' => (string) $store->zip_code,
            'status' => (bool) $store->status,
            'city_id' => (int) $store->city_id,
        ];
    }

    private function storeDetail(Store $store): array
    {
        return array_merge($this->storeSummary($store), [
            'name_translations' => $store->getTranslations('name'),
            'latitude' => (float) $store->latitude,
            'longitude' => (float) $store->longitude,
            'address' => (string) $store->address,
        ]);
    }
}
