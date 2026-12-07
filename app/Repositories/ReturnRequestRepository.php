<?php

namespace App\Repositories;

use App\Enums\ReturnStatus;
use App\Interfaces\ReturnRequestRepositoryInterface;
use App\Models\ReturnRequest;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ReturnRequestRepository implements ReturnRequestRepositoryInterface
{
    public function pendingCount(): int
    {
        return ReturnRequest::where('status', ReturnStatus::Pending)->count();
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        return ReturnRequest::query()
            ->select('return_requests.*')
            ->leftJoin('orders', 'orders.id', '=', 'return_requests.order_id')
            ->leftJoin('users as customers', 'customers.id', '=', 'orders.customer_id')
            ->with(['order:id,order_number,customer_id', 'order.customer:id,name'])
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $inner) use ($search): void {
                    $inner->where('orders.order_number', 'like', '%'.$search.'%')
                        ->orWhere('customers.name', 'like', '%'.$search.'%')
                        ->orWhere('return_requests.reason', 'like', '%'.$search.'%');
                });
            })
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('return_requests.status', $status))
            ->orderByDesc('return_requests.requested_at')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->through(fn (ReturnRequest $request): array => $this->payload($request));
    }

    public function find(int $id): ?array
    {
        $request = ReturnRequest::with(['order:id,order_number,customer_id', 'order.customer:id,name'])->find($id);

        return $request ? $this->payload($request) : null;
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

        $status = $data['status'] ?? $request->status->value;

        return (bool) $request->update([
            'order_id' => $data['order_id'] ?? $request->order_id,
            'reason' => $data['reason'] ?? $request->reason,
            'status' => $status,
            'resolved_at' => in_array($status, [ReturnStatus::Approved->value, ReturnStatus::Rejected->value, ReturnStatus::Completed->value], true)
                ? ($request->resolved_at ?? now())
                : null,
        ]);
    }

    public function delete(int $id): bool
    {
        $request = ReturnRequest::find($id);

        return $request ? (bool) $request->delete() : false;
    }

    /** @return array<string, mixed> */
    private function payload(ReturnRequest $request): array
    {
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
}
