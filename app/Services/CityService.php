<?php

namespace App\Services;

use App\Interfaces\CityRepositoryInterface;
use App\Interfaces\StateRepositoryInterface;
use App\Models\City;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Throwable;

class CityService
{
    public function __construct(
        private CityRepositoryInterface $cities,
        private StateRepositoryInterface $states,
    ) {
    }

    public function list(): Collection
    {
        try {
            return $this->cities->list();
        } catch (Throwable $e) {
            Log::error('City listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function lookup(string $term): array
    {
        try {
            return $this->cities->search($term)
                ->map(fn (City $city): array => ['id' => $city->id, 'name' => $city->name])
                ->all();
        } catch (Throwable $e) {
            Log::error('City lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function listStates(): Collection
    {
        try {
            return $this->states->list();
        } catch (Throwable $e) {
            Log::error('City form states lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->cities->paginate($filters);

            return [
                'cities' => $page->appends($filters)->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('City index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            return [
                'states' => $this->states->list()->map(fn ($state): array => [
                    'id' => $state->id,
                    'name' => $state->name,
                ])->all(),
            ];
        } catch (Throwable $e) {
            Log::error('City form data failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $city = $this->cities->find($id);

            return [
                'city' => [
                    'id' => $city->id,
                    'name' => $city->name,
                    'state_id' => $city->state_id,
                    'state_name' => $city->state?->name ?? '',
                ],
            ];
        } catch (Throwable $e) {
            Log::error('City show failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): City
    {
        try {
            return $this->cities->create($data);
        } catch (Throwable $e) {
            Log::error('City creation failed', ['error' => $e->getMessage(), 'data' => $data]);
            throw $e;
        }
    }

    public function update(int $id, array $data): City
    {
        try {
            return $this->cities->update($id, $data);
        } catch (Throwable $e) {
            Log::error('City update failed', ['error' => $e->getMessage(), 'id' => $id, 'data' => $data]);
            throw $e;
        }
    }

    public function zonesForCity(int $id): array
    {
        try {
            return $this->cities->activeZonesForCity($id);
        } catch (Throwable $e) {
            Log::error('City zones lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function editData(int $id): array
    {
        try {
            $city = $this->cities->find($id);

            return array_merge($this->showData($id), [
                'states' => $this->states->list()->map(fn ($state): array => [
                    'id' => $state->id,
                    'name' => $state->name,
                ])->all(),
            ]);
        } catch (Throwable $e) {
            Log::error('City edit data failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            return $this->cities->delete($id);
        } catch (Throwable $e) {
            Log::error('City deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }
}
