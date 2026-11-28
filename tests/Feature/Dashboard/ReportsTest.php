<?php

namespace Tests\Feature\Dashboard;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class ReportsTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function order(array $overrides = []): Order
    {
        $order = new Order();
        $order->forceFill(array_merge([
            'order_number' => 'ORD-001',
            'customer_id' => User::factory()->create(['type' => 'customer'])->id,
            'driver_id' => null,
            'status' => OrderStatus::Delivered,
            'payment_status' => PaymentStatus::CashOnDelivery,
            'subtotal' => 100.00,
            'delivery_fee' => 10.00,
            'discount_total' => 0.00,
            'total' => 110.00,
            'placed_at' => now(),
        ], $overrides))->save();

        return $order;
    }

    public function test_index_shows_report_data_and_requires_permission(): void
    {
        $this->order();

        $this->actingAs($this->actingAsAdmin(['view_report']), 'admin')->get(route('reports.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Reports/Index')
                ->has('salesSummary')
                ->has('revenueByPeriod')
                ->has('orderStatusBreakdown')
                ->has('topSellingProducts')
                ->has('driverPerformance')
                ->has('financialSummary')
                ->has('recentOrders')
                ->has('lastUpdatedAt'));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('reports.index'))->assertForbidden();
    }

    public function test_index_includes_order_data_in_sales_summary(): void
    {
        $this->order(['total' => 250.50]);

        $this->actingAs($this->actingAsAdmin(['view_report']), 'admin')->get(route('reports.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('salesSummary.orderCount', 1)
                ->where('salesSummary.netRevenue', 250.50));
    }

    public function test_index_includes_recent_orders(): void
    {
        $driver = User::factory()->create(['type' => 'driver', 'name' => 'Test Driver']);
        $this->order([
            'driver_id' => $driver->id,
            'order_number' => 'ORD-999',
            'total' => 500.00,
        ]);

        $this->actingAs($this->actingAsAdmin(['view_report']), 'admin')->get(route('reports.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('recentOrders', 1)
                ->where('recentOrders.0.order_number', 'ORD-999')
                ->where('recentOrders.0.driver_name', 'Test Driver')
                ->where('recentOrders.0.total', 500));
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'reports.index'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name))
            ->assertForbidden();
    }
}
