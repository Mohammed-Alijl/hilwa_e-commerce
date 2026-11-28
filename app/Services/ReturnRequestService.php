<?php

namespace App\Services;

use App\Interfaces\ReturnRequestRepositoryInterface;
use Illuminate\Support\Facades\Log;
use Throwable;

class ReturnRequestService
{
    public function __construct(private ReturnRequestRepositoryInterface $returnRequest)
    {
    }

    public function indexData(): array
    {
        try {
            return [
                'returnRequests' => $this->returnRequest->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Return request index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            $orders = \App\Models\Order::orderByDesc('placed_at')
                ->limit(50)
                ->get()
                ->map(fn (\App\Models\Order $o) => [
                    'id' => $o->id,
                    'order_number' => $o->order_number,
                ])->all();

            return [
                'orders' => $orders,
            ];
        } catch (Throwable $e) {
            Log::error('Return request form data failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $request = $this->returnRequest->find($id);

            if (! $request) {
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "Return request {$id} not found."
                );
            }

            return ['returnRequest' => $request];
        } catch (Throwable $e) {
            Log::error('Return request show failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function create(array $data): void
    {
        try {
            $this->returnRequest->create($data);
        } catch (Throwable $e) {
            Log::error('Return request creation failed', ['error' => $e->getMessage(), 'data' => $data]);
            throw $e;
        }
    }

    public function update(int $id, array $data): void
    {
        try {
            $updated = $this->returnRequest->update($id, $data);

            if (! $updated) {
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "Return request {$id} not found."
                );
            }
        } catch (Throwable $e) {
            Log::error('Return request update failed', ['error' => $e->getMessage(), 'id' => $id, 'data' => $data]);
            throw $e;
        }
    }

    public function destroy(int $id): void
    {
        try {
            $deleted = $this->returnRequest->delete($id);

            if (! $deleted) {
                throw new \Illuminate\Database\Eloquent\ModelNotFoundException(
                    "Return request {$id} not found."
                );
            }
        } catch (Throwable $e) {
            Log::error('Return request deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }
}
