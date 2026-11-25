<?php

namespace App\Repositories;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Interfaces\ReportRepositoryInterface;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Carbon\CarbonImmutable;

class ReportRepository implements ReportRepositoryInterface
{
    public function salesSummary(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $totals = Order::whereBetween('placed_at', [$from, $to])
            ->selectRaw('COUNT(*) as order_count')
            ->selectRaw('COALESCE(SUM(total), 0) as gross_total')
            ->selectRaw('COALESCE(SUM(CASE WHEN status NOT IN (?, ?) THEN total ELSE 0 END), 0) as net_revenue', [
                OrderStatus::Cancelled->value,
                OrderStatus::Returned->value,
            ])
            ->selectRaw('COALESCE(SUM(delivery_fee), 0) as delivery_fees')
            ->selectRaw('COALESCE(SUM(discount_total), 0) as discounts')
            ->first();

        return [
            'orderCount' => (int) ($totals->order_count ?? 0),
            'grossTotal' => round((float) ($totals->gross_total ?? 0), 2),
            'netRevenue' => round((float) ($totals->net_revenue ?? 0), 2),
            'deliveryFees' => round((float) ($totals->delivery_fees ?? 0), 2),
            'discounts' => round((float) ($totals->discounts ?? 0), 2),
            'averageOrderValue' => $totals->order_count > 0
                ? round((float) ($totals->net_revenue ?? 0) / (int) $totals->order_count, 2)
                : 0.0,
        ];
    }

    public function revenueByPeriod(CarbonImmutable $from, CarbonImmutable $to, string $range): array
    {
        $hourly = $range === 'today';
        $format = $hourly ? '%Y-%m-%d %H:00:00' : '%Y-%m-%d';

        $rows = Order::whereBetween('placed_at', [$from, $to])
            ->selectRaw("DATE_FORMAT(placed_at, '{$format}') as bucket")
            ->selectRaw('COUNT(*) as order_count')
            ->selectRaw('COALESCE(SUM(CASE WHEN status NOT IN (?, ?) THEN total ELSE 0 END), 0) as revenue', [
                OrderStatus::Cancelled->value,
                OrderStatus::Returned->value,
            ])
            ->groupBy('bucket')
            ->orderBy('bucket')
            ->get();

        $values = $rows->map(fn ($row) => [
            'bucket' => (string) $row->bucket,
            'revenue' => round((float) $row->revenue, 2),
            'order_count' => (int) $row->order_count,
        ])->keyBy('bucket');

        $cursor = $from->copy()->startOfHour();
        $end = $to;
        $step = $hourly ? 1 : 24;
        $series = [];

        while ($cursor->lte($end)) {
            $key = $cursor->format($hourly ? 'Y-m-d H:00:00' : 'Y-m-d');
            $point = $values->get($key);
            $series[] = $point ?? ['bucket' => $key, 'revenue' => 0.0, 'order_count' => 0];
            $cursor = $hourly ? $cursor->addHour() : $cursor->addDay()->startOfDay();
        }

        return $series;
    }

    public function orderStatusBreakdown(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $counts = array_fill_keys(
            array_map(fn (OrderStatus $s): string => $s->value, OrderStatus::cases()),
            0
        );

        foreach (Order::whereBetween('placed_at', [$from, $to])
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status') as $status => $count) {
            $counts[$status] = (int) $count;
        }

        return $counts;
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
            ->limit(10)
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->id,
                'name' => $this->translateProductName((string) $row->name),
                'sku' => (string) $row->sku,
                'unitsSold' => (int) $row->units_sold,
                'revenue' => round((float) $row->revenue, 2),
            ])
            ->all();
    }

    public function driverPerformance(CarbonImmutable $from, CarbonImmutable $to): array
    {
        return User::where('type', 'driver')
            ->selectRaw('users.id, users.name, COALESCE(SUM(o.total), 0) as total_revenue, COUNT(o.id) as order_count')
            ->leftJoin('orders as o', function ($join) use ($from, $to) {
                $join->on('o.driver_id', '=', 'users.id')
                    ->whereBetween('o.placed_at', [$from, $to])
                    ->whereNotIn('o.status', [OrderStatus::Cancelled->value, OrderStatus::Returned->value]);
            })
            ->groupBy('users.id', 'users.name')
            ->orderByDesc('total_revenue')
            ->limit(10)
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->id,
                'name' => (string) $row->name,
                'total_revenue' => round((float) $row->total_revenue, 2),
                'order_count' => (int) $row->order_count,
            ])
            ->all();
    }

    public function financialSummary(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $codPending = Order::where('status', OrderStatus::Delivered->value)
            ->where('payment_status', PaymentStatus::CashOnDelivery->value)
            ->whereNull('cash_collected_at')
            ->sum('total');

        $netRevenue = Order::whereBetween('placed_at', [$from, $to])
            ->whereNotIn('status', [OrderStatus::Cancelled->value, OrderStatus::Returned->value])
            ->sum('total');

        return [
            'net_revenue' => round((float) $netRevenue, 2),
            'cod_pending_collection' => round((float) $codPending, 2),
            'currency' => 'SAR',
        ];
    }

    public function recentOrders(CarbonImmutable $from, CarbonImmutable $to): array
    {
        return Order::with(['customer', 'driver'])
            ->whereBetween('placed_at', [$from, $to])
            ->orderByDesc('placed_at')
            ->limit(10)
            ->get()
            ->map(fn (Order $order) => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'customer_name' => $order->customer?->name,
                'driver_name' => $order->driver?->name,
                'status' => $order->status->value,
                'payment_status' => $order->payment_status->value,
                'total' => (float) $order->total,
                'placed_at' => $order->placed_at?->toIso8601String(),
            ])
            ->all();
    }

    private function translateProductName(string $json): string
    {
        $decoded = json_decode($json, true);

        return is_array($decoded)
            ? (string) ($decoded[app()->getLocale()] ?? $decoded['en'] ?? reset($decoded))
            : $json;
    }
}
