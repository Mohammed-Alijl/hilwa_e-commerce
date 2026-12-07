<?php

namespace App\Services;

use App\Interfaces\ReturnRequestRepositoryInterface;
use App\Models\Order;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\Log;
use Throwable;

class ReturnRequestService
{
    public function __construct(private ReturnRequestRepositoryInterface $returnRequest)
    {
    }

    public function indexData(array $filters = []): array
    {
        try {
            $page = $this->returnRequest->paginate($filters);

            return [
                'returnRequests' => $page->appends($filters)->toArray(),
                'filters' => [
                    'search' => $filters['search'] ?? '',
                    'status' => $filters['status'] ?? '',
                    'per_page' => $page->perPage(),
                    'page' => $page->currentPage(),
                ],
            ];
        } catch (Throwable $e) {
            Log::error('Return request index failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(): array
    {
        try {
            return [
                'orders' => Order::query()
                    ->orderByDesc('placed_at')
                    ->limit(100)
                    ->get(['id', 'order_number'])
                    ->map(fn (Order $order): array => [
                        'id' => $order->id,
                        'order_number' => $order->order_number,
                    ])->all(),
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
                throw new ModelNotFoundException("Return request {$id} not found.");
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
            if (! $this->returnRequest->update($id, $data)) {
                throw new ModelNotFoundException("Return request {$id} not found.");
            }
        } catch (Throwable $e) {
            Log::error('Return request update failed', ['error' => $e->getMessage(), 'id' => $id, 'data' => $data]);
            throw $e;
        }
    }

    public function destroy(int $id): void
    {
        try {
            if (! $this->returnRequest->delete($id)) {
                throw new ModelNotFoundException("Return request {$id} not found.");
            }
        } catch (Throwable $e) {
            Log::error('Return request deletion failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }
}
