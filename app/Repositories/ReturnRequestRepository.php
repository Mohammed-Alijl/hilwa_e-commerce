<?php

namespace App\Repositories;

use App\Enums\ReturnStatus;
use App\Interfaces\ReturnRequestRepositoryInterface;
use App\Models\ReturnRequest;

class ReturnRequestRepository implements ReturnRequestRepositoryInterface
{
    public function pendingCount(): int
    {
        return ReturnRequest::where('status', ReturnStatus::Pending)->count();
    }

    public function all(): array
    {
        return ReturnRequest::with(['order', 'order.customer'])
            ->orderByDesc('requested_at')
            ->get()
            ->map(fn (ReturnRequest $request) => [
                'id' => $request->id,
                'order_id' => $request->order_id,
                'order_number' => $request->order?->order_number,
                'customer_name' => $request->order?->customer?->name,
                'reason' => $request->reason,
                'status' => $request->status->value,
                'requested_at' => $request->requested_at?->toIso8601String(),
                'resolved_at' => $request->resolved_at?->toIso8601String(),
            ])
            ->all();
    }

    public function find(int $id): ?array
    {
        $request = ReturnRequest::with(['order', 'order.customer'])->find($id);

        if (! $request) {
            return null;
        }

        return [
            'id' => $request->id,
            'order_id' => $request->order_id,
            'order_number' => $request->order?->order_number,
            'customer_name' => $request->order?->customer?->name,
            'reason' => $request->reason,
            'status' => $request->status->value,
            'requested_at' => $request->requested_at?->toIso8601String(),
            'resolved_at' => $request->resolved_at?->toIso8601String(),
        ];
    }

    public function create(array $data): int
    {
        $request = ReturnRequest::create([
            'order_id' => $data['order_id'],
            'reason' => $data['reason'],
            'status' => ReturnStatus::Pending->value,
            'requested_at' => now(),
        ]);

        return (int) $request->id;
    }

    public function update(int $id, array $data): bool
    {
        $request = ReturnRequest::find($id);

        if (! $request) {
            return false;
        }

        return (bool) $request->update([
            'order_id' => $data['order_id'] ?? $request->order_id,
            'reason' => $data['reason'] ?? $request->reason,
            'status' => $data['status'] ?? $request->status,
            'resolved_at' => isset($data['status']) && in_array($data['status'], [ReturnStatus::Approved->value, ReturnStatus::Rejected->value, ReturnStatus::Completed->value])
                ? now()
                : $request->resolved_at,
        ]);
    }

    public function delete(int $id): bool
    {
        $request = ReturnRequest::find($id);

        if (! $request) {
            return false;
        }

        return (bool) $request->delete();
    }
}
