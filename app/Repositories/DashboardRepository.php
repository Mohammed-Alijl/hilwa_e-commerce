<?php

namespace App\Repositories;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReturnStatus;
use App\Interfaces\DashboardRepositoryInterface;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductDiscount;
use App\Models\ReturnRequest;
use App\Models\User;
use Carbon\CarbonImmutable;

class DashboardRepository implements DashboardRepositoryInterface
{
    private ?int $lowStockCount = null;

    private ?array $driverSnapshotCache = null;

    public function kpis(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $orderTotals = Order::whereBetween('placed_at', [$from, $to])
            ->selectRaw('COUNT(*) as orders')
            ->selectRaw('SUM(CASE WHEN status NOT IN (?, ?) THEN total ELSE 0 END) as revenue', [OrderStatus::Cancelled->value, OrderStatus::Returned->value])
            ->selectRaw('SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as active_deliveries', [OrderStatus::OutForDelivery->value])
            ->first();

        $revenue = (float) ($orderTotals->revenue ?? 0);
        $orders = (int) ($orderTotals->orders ?? 0);
        $activeDeliveries = (int) ($orderTotals->active_deliveries ?? 0);

        $deliveringStatus = OrderStatus::OutForDelivery->value;
        $people = User::selectRaw("SUM(CASE WHEN type = 'customer' THEN 1 ELSE 0 END) as customers")
            ->selectRaw("SUM(CASE WHEN type = 'driver' AND is_online = 1 AND id NOT IN (SELECT DISTINCT driver_id FROM orders WHERE status = ? AND driver_id IS NOT NULL) THEN 1 ELSE 0 END) as drivers_online", [$deliveringStatus])
            ->selectRaw("SUM(CASE WHEN type = 'driver' THEN 1 ELSE 0 END) as drivers_total")
            ->selectRaw('(SELECT COUNT(DISTINCT driver_id) FROM orders WHERE status = ? AND driver_id IS NOT NULL) as on_delivery', [$deliveringStatus])
            ->first();

        $total = (int) ($people->drivers_total ?? 0);
        $online = (int) ($people->drivers_online ?? 0);
        $onDelivery = (int) ($people->on_delivery ?? 0);
        $this->driverSnapshotCache = [
            'online' => $online,
            'on_delivery' => $onDelivery,
            'offline' => max(0, $total - $online - $onDelivery),
            'total' => $total,
        ];

        return [
            'revenueToday' => ['value' => round($revenue, 2), 'percentChange' => 0.0],
            'ordersToday' => ['value' => $orders, 'percentChange' => 0.0],
            'activeDeliveries' => ['value' => $activeDeliveries, 'percentChange' => 0.0],
            'customers' => ['value' => (int) ($people->customers ?? 0), 'percentChange' => 0.0],
            'driversOnline' => ['value' => $this->driverSnapshotCache['online'], 'percentChange' => 0.0],
            'lowStockProducts' => ['value' => $this->lowStockCount(), 'percentChange' => 0.0],
        ];
    }

    public function revenueSeries(CarbonImmutable $from, CarbonImmutable $to, string $range): array
    {
        $hourly = $range === 'today';
        $format = $hourly ? '%Y-%m-%d %H:00:00' : '%Y-%m-%d';
        $rows = Order::whereBetween('placed_at', [$from, $to])
            ->selectRaw("DATE_FORMAT(placed_at, '{$format}') as bucket")
            ->selectRaw('COUNT(*) as orders')
            ->selectRaw('COALESCE(SUM(CASE WHEN status NOT IN (?, ?) THEN total ELSE 0 END), 0) as revenue', [OrderStatus::Cancelled->value, OrderStatus::Returned->value])
            ->groupBy('bucket')
            ->orderBy('bucket')
            ->get();

        $values = $rows->map(fn ($row): array => [
            'bucket' => (string) $row->bucket,
            'revenue' => round((float) $row->revenue, 2),
            'orders' => (int) $row->orders,
        ])->keyBy('bucket');

        $cursor = $from->copy()->startOfHour();
        $end = $to;
        $step = $hourly ? 1 : 24;
        $series = [];

        while ($cursor->lte($end)) {
            $key = $cursor->format($hourly ? 'Y-m-d H:00:00' : 'Y-m-d');
            $point = $values->get($key);
            $series[] = $point ?? ['bucket' => $key, 'revenue' => 0.0, 'orders' => 0];
            $cursor = $hourly ? $cursor->addHour() : $cursor->addDay()->startOfDay();
        }

        return $series;
    }

    public function statusCounts(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $counts = array_fill_keys(array_map(fn (OrderStatus $status): string => $status->value, OrderStatus::cases()), 0);

        foreach (Order::whereBetween('placed_at', [$from, $to])
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status') as $status => $count) {
            $counts[$status] = (int) $count;
        }

        return $counts;
    }

    public function latestOrders(CarbonImmutable $from, CarbonImmutable $to): array
    {
        return Order::with(['customer', 'driver'])
            ->whereBetween('placed_at', [$from, $to])
            ->orderByDesc('placed_at')
            ->limit(6)
            ->get()
            ->map(fn (Order $order): array => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'customer_name' => $order->customer?->name,
                'status' => $order->status->value,
                'payment_status' => $order->payment_status->value,
                'total' => (float) $order->total,
                'placed_at' => $order->placed_at?->toIso8601String(),
            ])
            ->all();
    }

    public function lowStockProducts(): array
    {
        return $this->lowStockQuery()
            ->orderBy('stock_quantity')
            ->limit(5)
            ->get(['id', 'name', 'sku', 'stock_quantity'])
            ->map(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->getTranslation('name', app()->getLocale()),
                'sku' => (string) $product->sku,
                'quantity' => (int) $product->stock_quantity,
            ])
            ->all();
    }

    public function topSellingProducts(CarbonImmutable $from, CarbonImmutable $to): array
    {
        return OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'products.id', '=', 'order_items.product_id')
            ->whereBetween('orders.placed_at', [$from, $to])
            ->whereNotIn('orders.status', [OrderStatus::Cancelled->value, OrderStatus::Returned->value])
            ->selectRaw('products.id, products.name, products.sku, SUM(order_items.quantity) as units_sold, SUM(order_items.line_total) as revenue')
            ->groupBy('products.id', 'products.name', 'products.sku')
            ->orderByDesc('units_sold')
            ->limit(5)
            ->get()
            ->map(fn ($row): array => [
                'id' => (int) $row->id,
                'name' => $this->translateProductName((string) $row->name),
                'sku' => (string) $row->sku,
                'unitsSold' => (int) $row->units_sold,
                'revenue' => round((float) $row->revenue, 2),
            ])
            ->all();
    }

    public function alerts(CarbonImmutable $from, CarbonImmutable $to): array
    {
        return [
            'unassignedOrders' => Order::whereBetween('placed_at', [$from, $to])->whereNull('driver_id')->count(),
            'lowStock' => $this->lowStockCount(),
            'pendingReturns' => ReturnRequest::where('status', ReturnStatus::Pending->value)->count(),
            'expiringDiscounts' => ProductDiscount::whereBetween('end_date', [now()->toDateString(), now()->addDays(7)->toDateString()])->count(),
        ];
    }

    public function driverSnapshot(): array
    {
        if ($this->driverSnapshotCache !== null) {
            return $this->driverSnapshotCache;
        }

        $delivering = Order::where('status', OrderStatus::OutForDelivery->value)->whereNotNull('driver_id');
        $online = User::where('type', 'driver')->where('is_online', true)
            ->whereNotIn('id', (clone $delivering)->select('driver_id'))
            ->count();
        $onDelivery = (clone $delivering)->distinct()->count('driver_id');
        $total = User::where('type', 'driver')->count();

        return $this->driverSnapshotCache = [
            'online' => $online,
            'on_delivery' => $onDelivery,
            'offline' => max(0, $total - $online - $onDelivery),
            'total' => $total,
        ];
    }

    public function cashOnHand(): array
    {
        $amount = (float) Order::where('status', OrderStatus::Delivered->value)
            ->where('payment_status', PaymentStatus::CashOnDelivery->value)
            ->whereNull('cash_collected_at')
            ->sum('total');

        return ['amount' => round($amount, 2), 'currency' => 'SAR'];
    }

    private function lowStockCount(): int
    {
        return $this->lowStockCount ??= $this->lowStockQuery()->count();
    }

    private function lowStockQuery()
    {
        return Product::query()->whereColumn('stock_quantity', '<=', 'min_quantity');
    }

    private function translateProductName(string $json): string
    {
        $decoded = json_decode($json, true);

        return is_array($decoded)
            ? (string) ($decoded[app()->getLocale()] ?? $decoded['en'] ?? reset($decoded))
            : $json;
    }
}
