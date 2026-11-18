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

    public function listStates(): Collection
    {
        try {
            return $this->states->list();
        } catch (Throwable $e) {
            Log::error('City form states lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): City
    {
        try {
            return $this->cities->find($id);
        } catch (Throwable $e) {
            Log::error('City lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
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
}
