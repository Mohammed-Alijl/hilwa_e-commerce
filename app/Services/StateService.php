<?php

namespace App\Services;

use App\Interfaces\StateRepositoryInterface;
use App\Models\State;
use Illuminate\Support\Facades\Log;
use Throwable;

class StateService
{
    public function __construct(private StateRepositoryInterface $states)
    {
    }

    public function find(int $id): State
    {
        try {
            return $this->states->find($id);
        } catch (Throwable $e) {
            Log::error('State lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function citiesForState(int $id): string
    {
        try {
            return json_encode($this->states->citiesForState($id));
        } catch (Throwable $e) {
            Log::error('State cities lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }
}
