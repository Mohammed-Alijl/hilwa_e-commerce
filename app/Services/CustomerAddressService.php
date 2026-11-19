<?php

namespace App\Services;

use App\Interfaces\CustomerAddressRepositoryInterface;
use App\Models\CustomerAddress;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Throwable;

class CustomerAddressService
{
    public function __construct(private CustomerAddressRepositoryInterface $addresses)
    {
    }

    public function list(): Collection
    {
        try {
            return $this->addresses->list();
        } catch (Throwable $e) {
            Log::error('Customer address listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): CustomerAddress
    {
        try {
            return $this->addresses->find($id);
        } catch (Throwable $e) {
            Log::error('Customer address lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): CustomerAddress
    {
        try {
            return DB::transaction(fn () => $this->addresses->create($data));
        } catch (Throwable $e) {
            Log::error('Customer address creation failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function update(int $id, array $data): CustomerAddress
    {
        try {
            return DB::transaction(fn () => $this->addresses->update($id, $data));
        } catch (ModelNotFoundException $e) {
            Log::error('Customer address update lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw ValidationException::withMessages(['latitude' => 'Address not found']);
        } catch (Throwable $e) {
            Log::error('Customer address update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        try {
            return DB::transaction(fn () => $this->addresses->delete($id));
        } catch (ModelNotFoundException $e) {
            Log::error('Customer address delete lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw ValidationException::withMessages(['latitude' => 'Address not found']);
        } catch (Throwable $e) {
            Log::error('Customer address deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }
}
