<?php

namespace App\Services;

use App\Interfaces\ZoneRepositoryInterface;
use App\Models\Zone;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Throwable;

class ZoneService
{
    public function __construct(private ZoneRepositoryInterface $zones)
    {
    }

    public function list(): Collection
    {
        try {
            return $this->zones->list();
        } catch (Throwable $e) {
            Log::error('Zone listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function indexData(): array
    {
        try {
            return [
                'zones' => $this->zones->list()->map(fn (Zone $zone): array => [
                    'id' => $zone->id,
                    'name' => $zone->name,
                    'city_id' => $zone->city_id,
                    'city_name' => $zone->city?->name ?? '',
                    'store_id' => $zone->store_id,
                    'store_name' => $zone->store?->name ?? '',
                    'status' => $zone->status,
                    'postal_codes' => $zone->postal_codes,
                ])->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Zone index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            return [
                'stores' => $this->zones->listActiveStores()->map(fn ($store): array => [
                    'id' => $store->id,
                    'name' => $store->name,
                ])->all(),
                'states' => $this->zones->listStates()->map(fn ($state): array => [
                    'id' => $state->id,
                    'name' => $state->name,
                ])->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Zone form data failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $zone = $this->zones->find($id);

            return [
                'zone' => [
                    'id' => $zone->id,
                    'name' => $zone->name,
                    'city_id' => $zone->city_id,
                    'city_name' => $zone->city?->name ?? '',
                    'store_id' => $zone->store_id,
                    'store_name' => $zone->store?->name ?? '',
                    'status' => $zone->status,
                    'postal_codes' => is_array($zone->postal_codes) ? implode(',', $zone->postal_codes) : $zone->postal_codes,
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Zone show failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function editData(int $id): array
    {
        try {
            $zone = $this->zones->find($id);

            return array_merge($this->showData($id), [
                'stores' => $this->zones->listActiveStores()->map(fn ($store): array => [
                    'id' => $store->id,
                    'name' => $store->name,
                ])->all(),
                'states' => $this->zones->listStates()->map(fn ($state): array => [
                    'id' => $state->id,
                    'name' => $state->name,
                ])->all(),
            ]);
        } catch (Throwable $e) {
            Log::error('Zone edit data failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function find(int $id): Zone
    {
        try {
            return $this->zones->find($id);
        } catch (Throwable $e) {
            Log::error('Zone lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function listActiveStores(): Collection
    {
        try {
            return $this->zones->listActiveStores();
        } catch (Throwable $e) {
            Log::error('Zone form stores lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function listStates(): Collection
    {
        try {
            return $this->zones->listStates();
        } catch (Throwable $e) {
            Log::error('Zone form states lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function create(array $data): Zone
    {
        try {
            return $this->zones->create($this->prepareData($data));
        } catch (Throwable $e) {
            Log::error('Zone creation failed', ['error' => $e->getMessage(), 'data' => $data]);
            throw $e;
        }
    }

    public function update(int $id, array $data): Zone
    {
        try {
            return $this->zones->update($id, $this->prepareData($data));
        } catch (Throwable $e) {
            Log::error('Zone update failed', ['error' => $e->getMessage(), 'id' => $id, 'data' => $data]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            return $this->zones->delete($id);
        } catch (Throwable $e) {
            Log::error('Zone deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    /**
     * Wire format: comma-separated postal codes; stored as a trimmed array.
     */
    private function prepareData(array $data): array
    {
        $data['postal_codes'] = array_map('trim', explode(',', $data['postal_codes']));

        return $data;
    }
}
