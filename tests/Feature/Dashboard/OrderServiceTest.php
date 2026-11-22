<?php

namespace Tests\Feature\Dashboard;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Interfaces\CustomerRepositoryInterface;
use App\Interfaces\DriverRepositoryInterface;
use App\Interfaces\OrderRepositoryInterface;
use App\Interfaces\ReturnRequestRepositoryInterface;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Unit;
use App\Models\User;
use App\Services\OrderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Mockery;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class OrderServiceTest extends TestCase
{
    use RefreshDatabase;

    private function product(): Product
    {
        return Product::create([
            'name' => ['en' => 'Milk', 'ar' => 'حليب'],
            'description_en' => 'Milk',
            'description_ar' => 'حليب',
            'sku' => 'MILK-1',
            'price' => 99,
            'unit_id' => Unit::create(['name' => ['en' => 'Bottle']])->id,
            'category_id' => Category::factory()->create()->id,
            'stock_status' => '0',
        ]);
    }

    private function payload(): array
    {
        $product = $this->product();

        return [
            'customer_id' => User::factory()->customer()->create()->id,
            'driver_id' => null,
            'payment_status' => 'cash_on_delivery',
            'delivery_fee' => '5.50',
            'discount_total' => '1.37',
            'notes' => 'Leave at the door',
            'items' => [
                ['product_id' => $product->id, 'unit_price' => '12.50', 'quantity' => 2],
                ['product_id' => $product->id, 'unit_price' => '0.29', 'quantity' => 3],
            ],
        ];
    }

    public function test_create_calculates_totals_and_snapshots_products_instead_of_trusting_posted_values(): void
    {
        $this->freezeSecond();
        $data = $this->payload();
        $data['subtotal'] = '999.00';
        $data['total'] = '999.00';
        $data['status'] = 'delivered';
        $data['order_number'] = 'CLIENT-NUMBER';
        $data['placed_at'] = '2000-01-01 00:00:00';
        $data['delivered_at'] = now();
        $data['cash_collected_at'] = now();
        $data['items'][0]['product_name'] = 'Forged name';
        $data['items'][0]['sku'] = 'FORGED';
        $data['items'][0]['line_total'] = '999.00';

        $order = app(OrderService::class)->create($data);

        $this->assertSame('25.87', $order->subtotal);
        $this->assertSame('30.00', $order->total);
        $this->assertSame(OrderStatus::Pending, $order->status);
        $this->assertSame(PaymentStatus::CashOnDelivery, $order->payment_status);
        $this->assertNull($order->driver_id);
        $this->assertNull($order->delivered_at);
        $this->assertNull($order->cash_collected_at);
        $this->assertTrue($order->placed_at->equalTo(now()));
        $this->assertSame('Leave at the door', $order->notes);
        $this->assertCount(2, $order->items);
        $this->assertSame('Milk', $order->items[0]->product_name);
        $this->assertSame('MILK-1', $order->items[0]->sku);
        $this->assertSame('25.00', $order->items[0]->line_total);
        $this->assertSame('0.87', $order->items[1]->line_total);
    }

    public function test_create_generates_unique_order_numbers_from_inserted_ids(): void
    {
        $data = $this->payload();
        $service = app(OrderService::class);

        $first = $service->create($data);
        $second = $service->create($data);

        $this->assertMatchesRegularExpression('/^ORD-\d{5,}$/', $first->order_number);
        $this->assertSame('ORD-'.str_pad((string) (10000 + $first->id), 5, '0', STR_PAD_LEFT), $first->order_number);
        $this->assertNotSame($first->order_number, $second->order_number);
    }

    public function test_update_replaces_items_and_recalculates_totals_without_changing_lifecycle_fields(): void
    {
        $data = $this->payload();
        $service = app(OrderService::class);
        $order = $service->create($data);
        $originalItemIds = $order->items->pluck('id')->all();
        $data['items'] = [['product_id' => $data['items'][0]['product_id'], 'unit_price' => '7.25', 'quantity' => 2]];
        $data['discount_total'] = '0.00';
        $data['total'] = '999.00';
        $data['order_number'] = 'FORGED';
        $data['status'] = 'delivered';

        $updated = $service->update($order->id, $data);

        $this->assertSame('14.50', $updated->subtotal);
        $this->assertSame('20.00', $updated->total);
        $this->assertCount(1, $updated->items);
        $this->assertSame('14.50', $updated->items[0]->line_total);
        $this->assertSame($order->order_number, $updated->order_number);
        $this->assertSame(OrderStatus::Pending, $updated->status);
        $this->assertTrue($order->placed_at->equalTo($updated->placed_at));
        foreach ($originalItemIds as $id) {
            $this->assertDatabaseMissing('order_items', ['id' => $id]);
        }
    }

    public function test_failed_item_creation_rolls_back_the_order(): void
    {
        $data = $this->payload();
        OrderItem::created(static function (): void {
            throw new RuntimeException('item write failed');
        });

        try {
            app(OrderService::class)->create($data);
            $this->fail('Expected item creation to fail');
        } catch (RuntimeException $e) {
            $this->assertSame('item write failed', $e->getMessage());
        }

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('order_items', 0);
    }

    public function test_failed_item_replacement_restores_the_original_items_and_totals(): void
    {
        $data = $this->payload();
        $service = app(OrderService::class);
        $order = $service->create($data);
        $itemIds = $order->items->pluck('id')->all();
        $data['items'] = [['product_id' => $data['items'][0]['product_id'], 'unit_price' => '10.00', 'quantity' => 1]];
        OrderItem::created(static function (): void {
            throw new RuntimeException('item replacement failed');
        });

        try {
            $service->update($order->id, $data);
            $this->fail('Expected item replacement to fail');
        } catch (RuntimeException $e) {
            $this->assertSame('item replacement failed', $e->getMessage());
        }

        $restored = $service->find($order->id);
        $this->assertSame('30.00', $restored->total);
        $this->assertSame($itemIds, $restored->items->pluck('id')->all());
        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('order_items', 2);
    }

    public static function allowedTransitions(): array
    {
        return [
            ['pending', OrderStatus::Confirmed],
            ['pending', OrderStatus::Cancelled],
            ['confirmed', OrderStatus::Assigned],
            ['confirmed', OrderStatus::Cancelled],
            ['assigned', OrderStatus::OutForDelivery],
            ['assigned', OrderStatus::Cancelled],
            ['out_for_delivery', OrderStatus::Delivered],
            ['out_for_delivery', OrderStatus::Returned],
        ];
    }

    #[DataProvider('allowedTransitions')]
    public function test_change_status_persists_allowed_transitions(string $from, OrderStatus $to): void
    {
        $order = Order::factory()->create(['status' => $from]);

        $updated = app(OrderService::class)->changeStatus($order->id, $to);

        $this->assertSame($to, $updated->status);
        $this->assertSame($to, $order->fresh()->status);
        if ($to === OrderStatus::Delivered) {
            $this->assertNotNull($updated->delivered_at);
        } else {
            $this->assertNull($updated->delivered_at);
        }
    }

    public static function rejectedTransitions(): array
    {
        return [
            ['pending', OrderStatus::Delivered],
            ['confirmed', OrderStatus::Pending],
            ['assigned', OrderStatus::Confirmed],
            ['out_for_delivery', OrderStatus::Cancelled],
            ['delivered', OrderStatus::Cancelled],
            ['cancelled', OrderStatus::Confirmed],
            ['returned', OrderStatus::Pending],
        ];
    }

    #[DataProvider('rejectedTransitions')]
    public function test_change_status_rejects_invalid_transitions_without_writing(string $from, OrderStatus $to): void
    {
        $order = Order::factory()->create(['status' => $from]);

        try {
            app(OrderService::class)->changeStatus($order->id, $to);
            $this->fail('Expected transition to be rejected');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('status', $e->errors());
        }

        $this->assertSame($from, $order->fresh()->status->value);
    }

    public function test_repeating_delivery_does_not_overwrite_the_delivery_timestamp(): void
    {
        $order = Order::factory()->delivered()->create(['delivered_at' => now()->subDay()]);

        $updated = app(OrderService::class)->changeStatus($order->id, OrderStatus::Delivered);

        $this->assertTrue($order->delivered_at->equalTo($updated->delivered_at));
    }

    public function test_assigning_a_driver_advances_confirmed_orders_and_allows_reassignment_before_dispatch(): void
    {
        $order = Order::factory()->confirmed()->create(['driver_id' => null]);
        $driver = User::factory()->driver()->create();
        $replacement = User::factory()->driver()->create();
        $service = app(OrderService::class);

        $assigned = $service->assignDriver($order->id, $driver->id);
        $this->assertSame(OrderStatus::Assigned, $assigned->status);
        $this->assertSame($driver->id, $assigned->driver_id);
        $this->assertSame($replacement->id, $service->assignDriver($order->id, $replacement->id)->driver_id);
    }

    public function test_pending_orders_can_reserve_and_clear_a_driver_without_skipping_confirmation(): void
    {
        $order = Order::factory()->pending()->create(['driver_id' => null]);
        $driver = User::factory()->driver()->create();
        $service = app(OrderService::class);

        $reserved = $service->assignDriver($order->id, $driver->id);
        $this->assertSame(OrderStatus::Pending, $reserved->status);
        $this->assertSame($driver->id, $reserved->driver_id);
        $this->assertNull($service->assignDriver($order->id, null)->driver_id);
    }

    public function test_assigned_orders_cannot_clear_their_driver(): void
    {
        $order = Order::factory()->assigned()->create();

        try {
            app(OrderService::class)->assignDriver($order->id, null);
            $this->fail('Expected driver removal to be rejected');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('driver_id', $e->errors());
        }

        $this->assertSame($order->driver_id, $order->fresh()->driver_id);
    }

    public function test_assignment_requires_a_driver_and_cannot_change_dispatched_orders(): void
    {
        $order = Order::factory()->confirmed()->create(['driver_id' => null]);
        $customer = User::factory()->customer()->create();
        $service = app(OrderService::class);

        try {
            $service->assignDriver($order->id, $customer->id);
            $this->fail('Expected a customer to be rejected as driver');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('driver_id', $e->errors());
        }
        $this->assertNull($order->fresh()->driver_id);

        $dispatched = Order::factory()->outForDelivery()->create();
        $this->expectException(ValidationException::class);
        $service->assignDriver($dispatched->id, User::factory()->driver()->create()->id);
    }

    public function test_change_status_requires_a_driver_before_assignment(): void
    {
        $order = Order::factory()->confirmed()->create(['driver_id' => null]);

        $this->expectException(ValidationException::class);
        app(OrderService::class)->changeStatus($order->id, OrderStatus::Assigned);
    }

    public function test_cancel_persists_cancellation_before_dispatch(): void
    {
        $order = Order::factory()->assigned()->create();

        $this->assertSame(OrderStatus::Cancelled, app(OrderService::class)->cancel($order->id)->status);
    }

    public function test_details_cannot_be_edited_after_dispatch(): void
    {
        $order = Order::factory()->delivered()->create();

        $this->expectException(ValidationException::class);
        app(OrderService::class)->update($order->id, $this->payload());
    }

    public function test_customer_type_and_non_negative_totals_are_domain_invariants(): void
    {
        $data = $this->payload();
        $data['customer_id'] = User::factory()->driver()->create()->id;
        $service = app(OrderService::class);

        try {
            $service->create($data);
            $this->fail('Expected a driver to be rejected as customer');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('customer_id', $e->errors());
        }

        $data['customer_id'] = User::factory()->customer()->create()->id;
        $data['discount_total'] = '100.00';
        try {
            $service->create($data);
            $this->fail('Expected a negative total to be rejected');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('discount_total', $e->errors());
        }
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_service_reads_return_orders_and_whitelisted_lookup_arrays(): void
    {
        $customer = User::factory()->customer()->create(['name' => 'Customer']);
        $driver = User::factory()->driver()->create(['name' => 'Driver']);
        $order = Order::factory()->confirmed()->create(['customer_id' => $customer->id, 'driver_id' => $driver->id]);
        $service = app(OrderService::class);

        $this->assertSame($order->id, $service->find($order->id)->id);
        $this->assertSame([$order->id], collect($service->paginate(['status' => 'confirmed'])->items())->pluck('id')->all());
        $this->assertSame([['id' => $customer->id, 'name' => 'Customer']], $service->customers());
        $this->assertSame([['id' => $driver->id, 'name' => 'Driver']], $service->drivers());
    }

    public static function repositoryFailures(): array
    {
        return [
            'create' => [OrderRepositoryInterface::class, 'create', 'create'],
            'update' => [OrderRepositoryInterface::class, 'findForUpdate', 'update'],
            'assign' => [OrderRepositoryInterface::class, 'findForUpdate', 'assignDriver'],
            'status' => [OrderRepositoryInterface::class, 'findForUpdate', 'changeStatus'],
            'cancel' => [OrderRepositoryInterface::class, 'findForUpdate', 'cancel'],
            'paginate' => [OrderRepositoryInterface::class, 'paginate', 'paginate'],
            'find' => [OrderRepositoryInterface::class, 'find', 'find'],
            'customers' => [CustomerRepositoryInterface::class, 'list', 'customers'],
            'drivers' => [DriverRepositoryInterface::class, 'list', 'drivers'],
            'index data' => [OrderRepositoryInterface::class, 'paginate', 'indexData'],
            'form data' => [CustomerRepositoryInterface::class, 'list', 'formData'],
            'detail data' => [OrderRepositoryInterface::class, 'find', 'showData'],
            'pending returns' => [ReturnRequestRepositoryInterface::class, 'pendingCount', 'pendingReturnsCount'],
            'snapshot' => [DriverRepositoryInterface::class, 'presenceCounts', 'snapshot'],
            'cash on hand' => [OrderRepositoryInterface::class, 'cashOnHand', 'cashOnHand'],
        ];
    }

    #[DataProvider('repositoryFailures')]
    public function test_every_public_method_logs_and_rethrows_repository_failures(string $interface, string $operation, string $method): void
    {
        $failure = new RuntimeException('database unavailable');
        $repository = Mockery::mock($interface);
        $repository->shouldReceive($operation)->once()->andThrow($failure);
        $this->app->instance($interface, $repository);
        Log::shouldReceive('error')->once()->with(
            Mockery::type('string'),
            Mockery::on(fn (array $context): bool => $context['error'] === 'database unavailable')
        );
        $args = match ($method) {
            'create' => [$this->payload()],
            'update' => [1, $this->payload()],
            'assignDriver' => [1, null],
            'changeStatus' => [1, OrderStatus::Confirmed],
            'cancel', 'find', 'showData' => [1],
            'paginate', 'indexData' => [[]],
            default => [],
        };

        try {
            app(OrderService::class)->{$method}(...$args);
            $this->fail('Expected repository failure to be rethrown');
        } catch (RuntimeException $e) {
            $this->assertSame($failure, $e);
        }
    }
}
