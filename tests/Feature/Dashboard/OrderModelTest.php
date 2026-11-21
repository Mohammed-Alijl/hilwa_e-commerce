<?php

namespace Tests\Feature\Dashboard;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReturnStatus;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ReturnRequest;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_factory_order_has_customer_driver_items_and_casts(): void
    {
        $order = Order::factory()
            ->delivered()
            ->cashOnDelivery()
            ->has(OrderItem::factory()->count(2), 'items')
            ->create([
                'subtotal' => '40.00',
                'delivery_fee' => '10.00',
                'discount_total' => '5.00',
                'total' => '45.00',
            ]);

        $this->assertSame(OrderStatus::Delivered, $order->status);
        $this->assertSame(PaymentStatus::CashOnDelivery, $order->payment_status);
        $this->assertSame('45.00', $order->total);
        $this->assertInstanceOf(CarbonImmutable::class, $order->placed_at);
        $this->assertInstanceOf(CarbonImmutable::class, $order->delivered_at);

        $this->assertSame('customer', $order->customer->type);
        $this->assertSame('driver', $order->driver->type);
        $this->assertCount(2, $order->items);
        $this->assertSame($order->id, $order->items->first()->order_id);
    }

    public function test_items_total_sums_line_totals(): void
    {
        $order = Order::factory()->create();
        OrderItem::factory()->for($order)->create(['line_total' => '20.00']);
        OrderItem::factory()->for($order)->create(['line_total' => '5.50']);

        $this->assertSame(25.5, $order->fresh()->items_total);
    }

    public function test_order_item_belongs_to_its_order_and_a_nullable_product(): void
    {
        $item = OrderItem::factory()->create([
            'product_id' => null,
            'product_name' => 'Snapshotted name',
            'sku' => 'SKU-1234',
            'unit_price' => '12.50',
            'quantity' => 2,
            'line_total' => '25.00',
        ]);

        $this->assertTrue($item->order->exists);
        $this->assertNull($item->product);
        $this->assertSame('Snapshotted name', $item->product_name);
        $this->assertSame('12.50', $item->unit_price);
        $this->assertSame(2, $item->quantity);
    }

    public function test_return_request_belongs_to_an_order(): void
    {
        $return = ReturnRequest::factory()->create();

        $this->assertSame(ReturnStatus::Pending, $return->status);
        $this->assertTrue($return->order->exists);
        $this->assertInstanceOf(CarbonImmutable::class, $return->requested_at);
        $this->assertNull($return->resolved_at);
    }

    public function test_factory_states_cover_every_status_and_payment_value(): void
    {
        $statuses = [
            'pending' => OrderStatus::Pending,
            'confirmed' => OrderStatus::Confirmed,
            'assigned' => OrderStatus::Assigned,
            'outForDelivery' => OrderStatus::OutForDelivery,
            'delivered' => OrderStatus::Delivered,
            'cancelled' => OrderStatus::Cancelled,
            'returned' => OrderStatus::Returned,
        ];
        foreach ($statuses as $state => $expected) {
            $this->assertSame($expected, Order::factory()->{$state}()->make()->status);
        }

        $payments = [
            'unpaid' => PaymentStatus::Unpaid,
            'cashOnDelivery' => PaymentStatus::CashOnDelivery,
            'onlinePaid' => PaymentStatus::OnlinePaid,
            'refunded' => PaymentStatus::Refunded,
        ];
        foreach ($payments as $state => $expected) {
            $this->assertSame($expected, Order::factory()->{$state}()->make()->payment_status);
        }
    }
}
