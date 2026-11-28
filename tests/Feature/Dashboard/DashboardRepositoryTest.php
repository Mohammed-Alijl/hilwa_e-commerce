<?php

namespace Tests\Feature\Dashboard;

use App\Enums\OrderStatus;
use App\Interfaces\DashboardRepositoryInterface;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Unit;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DashboardRepositoryTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_dashboard_aggregates_exclude_cancelled_and_returned_revenue_and_return_zero_safe_shapes(): void
    {
        CarbonImmutable::setTestNow('2026-11-22 12:00:00 Asia/Riyadh');
        $from = CarbonImmutable::parse('2026-11-22 00:00:00', 'Asia/Riyadh')->setTimezone('UTC');
        $to = CarbonImmutable::parse('2026-11-22 23:59:59', 'Asia/Riyadh')->setTimezone('UTC');

        Order::factory()->delivered()->create(['total' => '100.00', 'placed_at' => $from]);
        Order::factory()->cancelled()->create(['total' => '50.00', 'placed_at' => $from]);

        $repository = app(DashboardRepositoryInterface::class);

        $kpis = $repository->kpis($from, $to);
        $this->assertSame(100.0, $kpis['revenueToday']['value']);
        $this->assertSame(2, $kpis['ordersToday']['value']);

        $counts = $repository->statusCounts($from, $to);
        $this->assertSame(1, $counts[OrderStatus::Delivered->value]);
        $this->assertSame(1, $counts[OrderStatus::Cancelled->value]);
        $this->assertSame(array_sum($counts), 2);

        $this->assertSame([], $repository->topSellingProducts($from, $to));
        $this->assertIsArray($repository->latestOrders($from, $to));
        $this->assertIsArray($repository->lowStockProducts());
        $this->assertIsArray($repository->driverSnapshot());
        $this->assertIsArray($repository->cashOnHand());
    }

    public function test_latest_low_stock_top_selling_and_query_count_contract(): void
    {
        $from = CarbonImmutable::parse('2026-11-01 00:00:00', 'UTC');
        $to = CarbonImmutable::parse('2026-11-22 23:59:59', 'UTC');

        $customer = User::factory()->customer()->create();
        $unit = Unit::create(['name' => ['en' => 'Piece', 'ar' => 'قطعة']]);
        $category = Category::factory()->create(['name' => ['en' => 'Groceries', 'ar' => 'بقالة']]);
        $product = new Product();
        $product->forceFill([
            'name' => ['en' => 'Milk', 'ar' => 'حليب'],
            'description_en' => 'Milk',
            'description_ar' => 'حليب',
            'sku' => 'MILK-1',
            'price' => '8.33',
            'special_price' => '8.33',
            'min_quantity' => 5,
            'max_quantity' => 10,
            'show_customer_app' => true,
            'weight_in_points' => 0,
            'unit_id' => $unit->id,
            'category_id' => $category->id,
            'stock_quantity' => 2,
            'stock_status' => '0',
            'status' => true,
        ])->save();
        $order = Order::factory()->delivered()->create([
            'customer_id' => $customer->id,
            'placed_at' => '2026-11-22 10:00:00',
            'total' => '25.00',
        ]);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => 3,
            'unit_price' => '8.33',
            'line_total' => '24.99',
        ]);

        $queries = 0;
        DB::listen(function () use (&$queries): void {
            $queries++;
        });

        $repository = app(DashboardRepositoryInterface::class);
        $repository->kpis($from, $to);
        $repository->revenueSeries($from, $to, '30d');
        $repository->statusCounts($from, $to);
        $repository->latestOrders($from, $to);
        $repository->lowStockProducts();
        $repository->topSellingProducts($from, $to);
        $repository->alerts($from, $to);
        $repository->driverSnapshot();
        $repository->cashOnHand();

        $this->assertLessThanOrEqual(15, $queries);

        $latest = $repository->latestOrders($from, $to);
        $this->assertCount(1, $latest);
        $this->assertSame($order->order_number, $latest[0]['order_number']);

        $lowStock = $repository->lowStockProducts();
        $this->assertCount(1, $lowStock);
        $this->assertSame(2, $lowStock[0]['quantity']);

        $topSelling = $repository->topSellingProducts($from, $to);
        $this->assertCount(1, $topSelling);
        $this->assertSame(3, $topSelling[0]['unitsSold']);
        $this->assertSame(24.99, $topSelling[0]['revenue']);
    }
}
