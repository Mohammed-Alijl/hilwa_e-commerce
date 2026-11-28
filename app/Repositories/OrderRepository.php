<?php

namespace App\Repositories;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Interfaces\OrderRepositoryInterface;
use App\Models\Order;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class OrderRepository implements OrderRepositoryInterface
{
    public function paginate(array $filters): LengthAwarePaginator
    {
        return $this->applyFilters(Order::query(), $filters)
            ->with(['customer', 'driver', 'items'])
            ->orderByDesc('placed_at')
            ->orderByDesc('id')
            ->paginate((int) ($filters['per_page'] ?? 15));
    }

    public function find(int $id): Order
    {
        return Order::with(['customer', 'driver', 'items'])->findOrFail($id);
    }

    public function create(array $data): Order
    {
        return Order::create($data);
    }

    public function findForUpdate(int $id): Order
    {
        return Order::lockForUpdate()->findOrFail($id);
    }

    public function cashOnHand(): string
    {
        return (string) Order::where('status', OrderStatus::Delivered->value)
            ->where('payment_status', PaymentStatus::CashOnDelivery->value)
            ->whereNull('cash_collected_at')
            ->sum('total');
    }

    public function update(int $id, array $data): Order
    {
        $order = Order::findOrFail($id);
        $order->update($data);

        return $order;
    }

    public function dashboardSummary(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $statusCounts = array_fill_keys(
            array_map(fn (OrderStatus $status): string => $status->value, OrderStatus::cases()),
            0
        );

        $counts = Order::whereBetween('placed_at', [$from, $to])
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        foreach ($counts as $status => $count) {
            $statusCounts[$status] = (int) $count;
        }

        // Revenue excludes orders that never earned money; the approved lifecycle rule.
        $revenue = (float) Order::whereBetween('placed_at', [$from, $to])
            ->whereNotIn('status', [OrderStatus::Cancelled->value, OrderStatus::Returned->value])
            ->sum('total');

        $orders = array_sum($statusCounts);
        $revenueOrders = $orders - $statusCounts[OrderStatus::Cancelled->value] - $statusCounts[OrderStatus::Returned->value];

        return [
            'orders' => $orders,
            'revenue' => round($revenue, 2),
            'average_order_value' => $revenueOrders > 0 ? round($revenue / $revenueOrders, 2) : 0.0,
            'status_counts' => $statusCounts,
        ];
    }

    /**
     * @param  array{status?: string, payment_status?: string, driver_id?: int, from?: string, to?: string, search?: string}  $filters
     */
    private function applyFilters(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['payment_status'] ?? null, fn (Builder $query, string $payment) => $query->where('payment_status', $payment))
            ->when($filters['driver_id'] ?? null, fn (Builder $query, int $driverId) => $query->where('driver_id', $driverId))
            ->when($filters['from'] ?? null, fn (Builder $query, string $from) => $query->where('placed_at', '>=', CarbonImmutable::parse($from)->startOfDay()))
            ->when($filters['to'] ?? null, fn (Builder $query, string $to) => $query->where('placed_at', '<=', CarbonImmutable::parse($to)->endOfDay()))
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $like = '%'.$search.'%';

                $query->where(function (Builder $query) use ($like) {
                    $query->where('order_number', 'like', $like)
                        ->orWhereHas('customer', fn (Builder $query) => $query
                            ->where('name', 'like', $like)
                            ->orWhere('email', 'like', $like)
                            ->orWhere('mobile_number', 'like', $like));
                });
            });
    }
}
