<?php

namespace Tests\Feature\Dashboard;

use App\Enums\ReturnStatus;
use App\Models\Order;
use App\Models\ReturnRequest;
use App\Models\User;
use App\Services\OrderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardDataTest extends TestCase
{
    use RefreshDatabase;

    private function driver(bool $online): User
    {
        $driver = User::factory()->driver()->create();
        $driver->forceFill(['is_online' => $online])->save();

        return $driver;
    }

    public function test_pending_returns_count_only_pending_requests(): void
    {
        ReturnRequest::factory()->count(2)->create();
        ReturnRequest::factory()->create(['status' => ReturnStatus::Approved->value]);
        ReturnRequest::factory()->create(['status' => ReturnStatus::Rejected->value]);
        ReturnRequest::factory()->create(['status' => ReturnStatus::Completed->value]);

        $this->assertSame(2, app(OrderService::class)->pendingReturnsCount());
    }

    public function test_snapshot_splits_online_delivering_and_offline_drivers_without_double_counting(): void
    {
        $this->driver(true);
        $this->driver(true);
        $busyOnline = $this->driver(true);
        $busyOffline = $this->driver(false);
        $offline = $this->driver(false);
        User::factory()->customer()->create()->forceFill(['is_online' => true])->save();
        Order::factory()->outForDelivery()->create(['driver_id' => $busyOnline->id]);
        Order::factory()->outForDelivery()->create(['driver_id' => $busyOffline->id]);
        Order::factory()->assigned()->create(['driver_id' => $offline->id]);
        Order::factory()->outForDelivery()->create(['driver_id' => null]);

        $this->assertSame(
            ['online' => 2, 'on_delivery' => 2, 'offline' => 1, 'total' => 5],
            app(OrderService::class)->snapshot()
        );
    }

    public function test_cash_on_hand_sums_only_uncollected_delivered_cash_orders(): void
    {
        Order::factory()->delivered()->cashOnDelivery()->create(['total' => '25.50']);
        Order::factory()->delivered()->cashOnDelivery()->create(['total' => '10.25']);
        Order::factory()->delivered()->cashOnDelivery()->create(['total' => '99.00', 'cash_collected_at' => now()]);
        Order::factory()->delivered()->onlinePaid()->create(['total' => '50.00']);
        Order::factory()->outForDelivery()->cashOnDelivery()->create(['total' => '40.00']);
        Order::factory()->cancelled()->cashOnDelivery()->create(['total' => '30.00']);

        $this->assertSame(
            ['amount' => 35.75, 'currency' => 'SAR'],
            app(OrderService::class)->cashOnHand()
        );
    }
}
