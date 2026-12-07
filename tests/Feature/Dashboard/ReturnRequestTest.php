<?php

namespace Tests\Feature\Dashboard;

use App\Models\Order;
use App\Models\ReturnRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class ReturnRequestTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function returnRequest(array $overrides = []): ReturnRequest
    {
        $customer = new User();
        $customer->forceFill(array_merge([
            'name' => 'Test Customer',
            'email' => 'customer@example.test',
            'password' => Hash::make('password'),
            'mobile_number' => '11112222',
            'type' => 'customer',
        ], $overrides))->save();

        $order = Order::create([
            'order_number' => 'ORD-001',
            'customer_id' => $customer->id,
            'driver_id' => null,
            'status' => 'delivered',
            'payment_status' => 'cash_on_delivery',
            'subtotal' => 100.00,
            'delivery_fee' => 10.00,
            'discount_total' => 0.00,
            'total' => 110.00,
            'placed_at' => now(),
        ]);

        $returnRequest = new ReturnRequest();
        $returnRequest->forceFill(array_merge([
            'order_id' => $order->id,
            'reason' => 'Defective product',
            'status' => 'pending',
            'requested_at' => now(),
        ], $overrides))->save();

        return $returnRequest;
    }

    private function returnRequestPayload(): array
    {
        $customer = new User();
        $customer->forceFill(array_merge([
            'name' => 'Payload Customer',
            'email' => 'payload@example.test',
            'password' => Hash::make('password'),
            'mobile_number' => '22223333',
            'type' => 'customer',
        ]))->save();

        $order = Order::create([
            'order_number' => 'ORD-002',
            'customer_id' => $customer->id,
            'driver_id' => null,
            'status' => 'delivered',
            'payment_status' => 'cash_on_delivery',
            'subtotal' => 200.00,
            'delivery_fee' => 10.00,
            'discount_total' => 0.00,
            'total' => 210.00,
            'placed_at' => now(),
        ]);

        return [
            'order_id' => $order->id,
            'reason' => 'Wrong item received',
        ];
    }

    public function test_index_lists_return_requests_and_requires_permission(): void
    {
        $returnRequest = $this->returnRequest();

        $this->actingAs($this->actingAsAdmin(['view_return']), 'admin')->get(route('return-requests.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/ReturnRequests/Index')
                ->has('returnRequests.data', 1)
                ->where('returnRequests.data.0.id', $returnRequest->id)
                ->where('returnRequests.data.0.status', 'pending')
                ->has('filters'));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('return-requests.index'))->assertForbidden();
    }

    public function test_create_shows_order_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_return']), 'admin')->get(route('return-requests.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/ReturnRequests/Create')
                ->has('orders'));
    }

    public function test_store_creates_return_request_and_returns_success(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_return']), 'admin')->post(route('return-requests.store'), $this->returnRequestPayload())
            ->assertRedirect(route('return-requests.index'))->assertSessionHas('add-success');

        $this->assertDatabaseHas('return_requests', [
            'reason' => 'Wrong item received',
            'status' => 'pending',
        ]);
    }

    public function test_show_and_edit_display_return_request_and_orders(): void
    {
        $returnRequest = $this->returnRequest();
        $admin = $this->actingAs($this->actingAsAdmin(['view_return', 'edit_return']), 'admin');

        $admin->get(route('return-requests.show', $returnRequest->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/ReturnRequests/Show')
                ->where('returnRequest.id', $returnRequest->id));
        $admin->get(route('return-requests.edit', $returnRequest->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/ReturnRequests/Edit')
                ->has('orders')
                ->where('returnRequest.id', $returnRequest->id));
    }

    public function test_update_changes_return_request_fields(): void
    {
        $returnRequest = $this->returnRequest();
        $customer = new User();
        $customer->forceFill(array_merge([
            'name' => 'Update Customer',
            'email' => 'update@example.test',
            'password' => Hash::make('password'),
            'mobile_number' => '33334444',
            'type' => 'customer',
        ]))->save();

        $order = Order::create([
            'order_number' => 'ORD-003',
            'customer_id' => $customer->id,
            'driver_id' => null,
            'status' => 'delivered',
            'payment_status' => 'cash_on_delivery',
            'subtotal' => 300.00,
            'delivery_fee' => 10.00,
            'discount_total' => 0.00,
            'total' => 310.00,
            'placed_at' => now(),
        ]);

        $this->actingAs($this->actingAsAdmin(['edit_return']), 'admin')->put(route('return-requests.update', $returnRequest->id), [
            'order_id' => $order->id,
            'reason' => 'Updated reason',
            'status' => 'approved',
        ])->assertRedirect(route('return-requests.index'))->assertSessionHas('edit-success');

        $returnRequest->refresh();
        $this->assertSame($order->id, $returnRequest->order_id);
        $this->assertSame('Updated reason', $returnRequest->reason);
        $this->assertSame('approved', $returnRequest->status->value);
        $this->assertNotNull($returnRequest->resolved_at);
    }

    public function test_destroy_removes_return_request(): void
    {
        $returnRequest = $this->returnRequest();

        $this->actingAs($this->actingAsAdmin(['delete_return']), 'admin')->delete(route('return-requests.destroy', $returnRequest->id))
            ->assertRedirect(route('return-requests.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($returnRequest);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'return-requests.index'],
            ['get', 'return-requests.create'],
            ['get', 'return-requests.show'],
            ['get', 'return-requests.edit'],
            ['post', 'return-requests.store'],
            ['put', 'return-requests.update'],
            ['delete', 'return-requests.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $returnRequest = $this->returnRequest();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['return-requests.show', 'return-requests.edit', 'return-requests.update', 'return-requests.destroy'], true) ? $returnRequest->id : []))
            ->assertForbidden();
    }
}
