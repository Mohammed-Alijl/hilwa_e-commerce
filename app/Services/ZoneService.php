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
