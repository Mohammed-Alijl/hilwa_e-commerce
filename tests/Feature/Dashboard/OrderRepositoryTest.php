<?php

namespace Tests\Feature\Dashboard;

use App\Interfaces\OrderRepositoryInterface;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Pagination\LengthAwarePaginator;
use Tests\TestCase;

class OrderRepositoryTest extends TestCase
{
    use RefreshDatabase;

    private OrderRepositoryInterface $repository;

    protected function setUp(): void
    {
        parent::setUp();

        $this->repository = app(OrderRepositoryInterface::class);
    }

    public function test_paginate_filters_by_status(): void
    {
        $confirmed = Order::factory()->confirmed()->create();
        Order::factory()->pending()->create();

        $page = $this->repository->paginate(['status' => 'confirmed']);

        $this->assertSame([$confirmed->id], collect($page->items())->pluck('id')->all());
    }

    public function test_paginate_filters_by_payment_status(): void
    {
        $paid = Order::factory()->onlinePaid()->create();
        Order::factory()->unpaid()->create();

        $page = $this->repository->paginate(['payment_status' => 'online_paid']);

        $this->assertSame([$paid->id], collect($page->items())->pluck('id')->all());
    }

    public function test_paginate_filters_by_driver(): void
    {
        $driver = User::factory()->driver()->create();
        $assigned = Order::factory()->create(['driver_id' => $driver->id]);
        Order::factory()->create(['driver_id' => User::factory()->driver()]);

        $page = $this->repository->paginate(['driver_id' => $driver->id]);

        $this->assertSame([$assigned->id], collect($page->items())->pluck('id')->all());
    }

    public function test_paginate_filters_by_inclusive_date_range(): void
    {
        $onStart = Order::factory()->create(['placed_at' => '2026-11-15 00:00:00']);
        $onEnd = Order::factory()->create(['placed_at' => '2026-11-15 23:59:59']);
        Order::factory()->create(['placed_at' => '2026-11-14 23:59:59']);
        Order::factory()->create(['placed_at' => '2026-11-16 00:00:00']);

        $page = $this->repository->paginate(['from' => '2026-11-15', 'to' => '2026-11-15']);

        $this->assertSame(
            [$onEnd->id, $onStart->id],
            collect($page->items())->pluck('id')->all()
        );
    }

    public function test_paginate_searches_order_number_and_customer_details(): void
    {
        $customer = User::factory()->customer()->create([
            'name' => 'Layla Hassan',
            'mobile_number' => '0551234567',
        ]);
        $match = Order::factory()->create([
            'customer_id' => $customer->id,
            'order_number' => 'ORD-55555',
        ]);
        Order::factory()->create(['order_number' => 'ORD-11111']);

        foreach (['55555', 'Layla', '0551234567'] as $term) {
            $page = $this->repository->paginate(['search' => $term]);
            $this->assertSame([$match->id], collect($page->items())->pluck('id')->all(), "Search [$term] failed.");
        }
    }

    public function test_paginate_eager_loads_relations_and_orders_latest_first(): void
    {
        $older = Order::factory()->create(['placed_at' => now()->subDay()]);
        $newer = Order::factory()->create(['placed_at' => now()]);
        OrderItem::factory()->for($newer)->create();

        $page = $this->repository->paginate([]);

        $this->assertInstanceOf(LengthAwarePaginator::class, $page);
        $this->assertSame([$newer->id, $older->id], collect($page->items())->pluck('id')->all());

        $first = $page->items()[0];
        $this->assertTrue($first->relationLoaded('customer'));
        $this->assertTrue($first->relationLoaded('driver'));
        $this->assertTrue($first->relationLoaded('items'));
        $this->assertSame('customer', $first->customer->type);
        $this->assertSame('driver', $first->driver->type);
        $this->assertCount(1, $first->items);
    }

    public function test_paginate_respects_the_requested_page_size(): void
    {
        Order::factory()->count(3)->create();

        $page = $this->repository->paginate(['per_page' => 2]);

        $this->assertSame(2, $page->perPage());
        $this->assertCount(2, $page->items());
        $this->assertSame(3, $page->total());
    }

    public function test_find_eager_loads_relations_and_fails_for_a_missing_order(): void
    {
        $order = Order::factory()->create();
        OrderItem::factory()->for($order)->create();

        $found = $this->repository->find($order->id);

        $this->assertSame($order->id, $found->id);
        $this->assertTrue($found->relationLoaded('customer'));
        $this->assertTrue($found->relationLoaded('driver'));
        $this->assertTrue($found->relationLoaded('items'));

        $this->expectException(ModelNotFoundException::class);
        $this->repository->find(999999);
    }

    public function test_create_and_update_persist_the_given_arrays(): void
    {
        $customer = User::factory()->customer()->create();
        $order = $this->repository->create([
            'order_number' => 'ORD-90001',
            'customer_id' => $customer->id,
            'driver_id' => null,
            'status' => 'pending',
            'payment_status' => 'unpaid',
            'subtotal' => '60.00',
            'delivery_fee' => '10.00',
            'discount_total' => '0.00',
            'total' => '70.00',
            'placed_at' => '2026-11-20 12:00:00',
        ]);

        $this->assertTrue($order->exists);
        $this->assertDatabaseHas('orders', [
            'order_number' => 'ORD-90001',
            'customer_id' => $customer->id,
            'total' => '70.00',
        ]);

        $updated = $this->repository->update($order->id, [
            'status' => 'confirmed',
            'total' => '65.00',
        ]);

        $this->assertSame($order->id, $updated->id);
        $this->assertSame('confirmed', $updated->status->value);
        $this->assertSame('65.00', $updated->total);
        $this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => 'confirmed', 'total' => '65.00']);
    }

    public function test_dashboard_summary_aggregates_the_inclusive_range_and_excludes_cancelled_and_returned_revenue(): void
    {
        $from = CarbonImmutable::parse('2026-11-01 00:00:00');
        $to = CarbonImmutable::parse('2026-11-30 23:59:59');

        Order::factory()->delivered()->create(['total' => '100.00', 'placed_at' => '2026-11-02 10:00:00']);
        Order::factory()->pending()->create(['total' => '50.00', 'placed_at' => '2026-11-03 10:00:00']);
        Order::factory()->outForDelivery()->create(['total' => '20.00', 'placed_at' => '2026-11-30 23:59:59']);
        Order::factory()->cancelled()->create(['total' => '70.00', 'placed_at' => '2026-11-05 10:00:00']);
        Order::factory()->returned()->create(['total' => '30.00', 'placed_at' => '2026-11-06 10:00:00']);
        Order::factory()->delivered()->create(['total' => '999.00', 'placed_at' => '2026-12-01 00:00:00']);

        $summary = $this->repository->dashboardSummary($from, $to);

        $this->assertSame(
            ['orders', 'revenue', 'average_order_value', 'status_counts'],
            array_keys($summary)
        );
        $this->assertSame(5, $summary['orders']);
        $this->assertSame(170.0, $summary['revenue']);
        $this->assertSame(56.67, $summary['average_order_value']);
        $this->assertSame([
            'pending' => 1,
            'confirmed' => 0,
            'assigned' => 0,
            'out_for_delivery' => 1,
            'delivered' => 1,
            'cancelled' => 1,
            'returned' => 1,
        ], $summary['status_counts']);
    }

    public function test_dashboard_summary_is_zero_safe_for_an_empty_range(): void
    {
        $from = CarbonImmutable::parse('2030-01-01 00:00:00');
        $to = CarbonImmutable::parse('2030-01-02 23:59:59');

        $summary = $this->repository->dashboardSummary($from, $to);

        $this->assertSame(0, $summary['orders']);
        $this->assertSame(0.0, $summary['revenue']);
        $this->assertSame(0.0, $summary['average_order_value']);
        $this->assertSame(array_fill_keys(['pending', 'confirmed', 'assigned', 'out_for_delivery', 'delivered', 'cancelled', 'returned'], 0), $summary['status_counts']);
    }
}
