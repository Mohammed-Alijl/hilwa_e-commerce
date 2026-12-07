<?php

namespace Tests\Feature\Dashboard;

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class OrderHttpTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function payload(): array
    {
        $product = Product::create([
            'name' => ['en' => 'Milk', 'ar' => 'حليب'],
            'description_en' => 'Milk',
            'description_ar' => 'حليب',
            'sku' => 'MILK-1',
            'price' => 99,
            'unit_id' => Unit::create(['name' => ['en' => 'Bottle']])->id,
            'category_id' => Category::factory()->create()->id,
            'stock_status' => '0',
        ]);

        return [
            'customer_id' => User::factory()->customer()->create()->id,
            'driver_id' => User::factory()->driver()->create()->id,
            'payment_status' => 'cash_on_delivery',
            'delivery_fee' => '5.50',
            'discount_total' => '1.37',
            'notes' => 'Leave at the door',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2, 'unit_price' => '12.50'],
                ['product_id' => $product->id, 'quantity' => 3, 'unit_price' => '0.29'],
            ],
        ];
    }

    public function test_index_returns_filtered_pagination_and_whitelisted_order_props(): void
    {
        $order = Order::factory()->confirmed()->onlinePaid()->create();
        Order::factory()->pending()->create();

        $this->actingAs($this->actingAsAdmin(['view_order']), 'admin')
            ->get(route('orders.index', ['status' => 'confirmed', 'per_page' => 1]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Orders/Index')
                ->has('orders.data', 1)
                ->where('orders.total', 1)
                ->where('orders.per_page', 1)
                ->where('orders.data.0.id', $order->id)
                ->where('orders.data.0.status', 'confirmed')
                ->where('orders.data.0.payment_status', 'online_paid')
                ->where('orders.data.0.total', '110.00')
                ->where('orders.data.0.customer.id', $order->customer_id)
                ->missing('orders.data.0.customer.password')
                ->missing('orders.data.0.customer.email')
                ->missing('orders.data.0.driver.email')
                ->where('filters.status', 'confirmed')
                ->where('filters.per_page', 1)
                ->where('filters.page', 1)
                ->where('filters.search', '')
                ->has('statuses', 7)
                ->has('payments', 4));
    }

    public function test_create_returns_only_whitelisted_form_lookups(): void
    {
        $data = $this->payload();

        $this->actingAs($this->actingAsAdmin(['add_order']), 'admin')
            ->get(route('orders.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Orders/Create')
                ->where('customers.0.id', $data['customer_id'])
                ->where('drivers.0.id', $data['driver_id'])
                ->where('products.0.id', $data['items'][0]['product_id'])
                ->missing('customers.0.email')
                ->missing('customers.0.password')
                ->missing('drivers.0.email')
                ->missing('products.0.description_en')
                ->has('payments', 4));
    }

    public function test_pagination_links_preserve_validated_filters(): void
    {
        Order::factory()->confirmed()->count(2)->create();
        Order::factory()->pending()->create();
        $filters = ['status' => 'confirmed', 'per_page' => 1];

        $this->actingAs($this->actingAsAdmin(['view_order']), 'admin')
            ->get(route('orders.index', $filters))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Orders/Index')
                ->where('orders.total', 2)
                ->where('orders.links.2.url', route('orders.index', array_merge($filters, ['page' => 2]))));
    }

    public function test_show_returns_snapshots_without_exposing_user_credentials(): void
    {
        $order = Order::factory()->confirmed()->create(['notes' => 'Handle carefully']);
        OrderItem::factory()->for($order)->create(['product_name' => 'Historic product']);

        $this->actingAs($this->actingAsAdmin(['view_order']), 'admin')
            ->get(route('orders.show', $order->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Orders/Show')
                ->where('order.id', $order->id)
                ->where('order.notes', 'Handle carefully')
                ->where('order.items.0.product_name', 'Historic product')
                ->has('order.items', 1)
                ->has('drivers')
                ->where('available_statuses.0', 'assigned')
                ->missing('order.customer.email')
                ->missing('order.driver.password'));
    }

    public function test_edit_returns_the_order_and_form_lookups(): void
    {
        $order = Order::factory()->create();

        $this->actingAs($this->actingAsAdmin(['edit_order']), 'admin')
            ->get(route('orders.edit', $order->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Orders/Edit')
                ->where('order.id', $order->id)
                ->where('order.customer_id', $order->customer_id)
                ->has('customers')
                ->has('drivers')
                ->has('products')
                ->has('payments', 4));
    }

    public function test_store_redirects_with_the_existing_flash_convention_and_persists_server_totals(): void
    {
        $data = $this->payload();

        $response = $this->actingAs($this->actingAsAdmin(['add_order']), 'admin')
            ->post(route('orders.store'), $data);

        $order = Order::sole();
        $response->assertRedirect(route('orders.show', $order->id))
            ->assertSessionHas('add-success', __('success_messages.order.add.success'));
        $this->assertDatabaseHas('orders', [
            'id' => $order->id, 'customer_id' => $data['customer_id'],
            'status' => 'pending', 'subtotal' => '25.87', 'total' => '30.00',
        ]);
        $this->assertDatabaseCount('order_items', 2);
        $this->assertDatabaseHas('order_items', ['order_id' => $order->id, 'product_name' => 'Milk', 'line_total' => '25.00']);
    }

    public function test_update_redirects_with_edit_flash_and_replaces_items(): void
    {
        $data = $this->payload();
        $order = Order::factory()->create();
        $old = OrderItem::factory()->for($order)->create();

        $this->actingAs($this->actingAsAdmin(['edit_order']), 'admin')
            ->put(route('orders.update', $order->id), $data)
            ->assertRedirect(route('orders.show', $order->id))
            ->assertSessionHas('edit-success', __('success_messages.order.edit.success'));

        $this->assertDatabaseHas('orders', ['id' => $order->id, 'total' => '30.00']);
        $this->assertDatabaseMissing('order_items', ['id' => $old->id]);
        $this->assertDatabaseCount('order_items', 2);
    }

    public function test_status_assignment_and_cancellation_use_the_existing_service_rules(): void
    {
        $order = Order::factory()->pending()->create();
        $admin = $this->actingAs($this->actingAsAdmin(['edit_order']), 'admin');

        $admin->post(route('orders.status.update', $order->id), ['status' => 'confirmed'])
            ->assertRedirect(route('orders.show', $order->id))
            ->assertSessionHas('edit-success', __('success_messages.order.edit.success'));
        $driver = User::factory()->driver()->create();
        $admin->put(route('orders.driver.update', $order->id), ['driver_id' => $driver->id])
            ->assertRedirect(route('orders.show', $order->id));
        $this->assertDatabaseHas('orders', [
            'id' => $order->id, 'status' => 'assigned', 'driver_id' => $driver->id,
        ]);

        $cancellable = Order::factory()->pending()->create();
        $admin->post(route('orders.cancel', $cancellable->id))
            ->assertRedirect(route('orders.show', $cancellable->id));
        $this->assertDatabaseHas('orders', ['id' => $cancellable->id, 'status' => 'cancelled']);
    }

    public function test_order_completes_create_assign_deliver_flow_and_updates_cash_data(): void
    {
        $data = $this->payload();
        $admin = $this->actingAs($this->actingAsAdmin(['add_order', 'edit_order', 'view_order']), 'admin');
        $admin->post(route('orders.store'), $data)->assertRedirect();
        $order = Order::sole();

        $admin->post(route('orders.status.update', $order->id), ['status' => 'confirmed'])->assertRedirect();
        $admin->put(route('orders.driver.update', $order->id), ['driver_id' => $data['driver_id']])->assertRedirect();
        $admin->post(route('orders.status.update', $order->id), ['status' => 'out_for_delivery'])->assertRedirect();
        $admin->post(route('orders.status.update', $order->id), ['status' => 'delivered'])->assertRedirect();

        $this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => 'delivered']);
        $this->assertNotNull($order->fresh()->delivered_at);
        $this->assertSame(['amount' => 30.0, 'currency' => 'SAR'], app(\App\Services\OrderService::class)->cashOnHand());
    }

    public function test_invalid_order_transition_and_driver_assignment_return_field_errors(): void
    {
        $order = Order::factory()->delivered()->create();
        $admin = $this->actingAs($this->actingAsAdmin(['edit_order']), 'admin');

        $admin->post(route('orders.status.update', $order->id), ['status' => 'confirmed'])
            ->assertRedirect()->assertSessionHasErrors('status');
        $customer = User::factory()->customer()->create();
        $admin->put(route('orders.driver.update', $order->id), ['driver_id' => $customer->id])
            ->assertRedirect()->assertSessionHasErrors('driver_id');
        $this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => 'delivered']);
    }

    public function test_guest_and_default_guard_customer_cannot_access_order_pages(): void
    {
        $this->get(route('orders.index'))->assertRedirect();

        $this->actingAs(User::factory()->customer()->create(), 'web')
            ->get(route('orders.index'))->assertRedirect();
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'orders.index'],
            ['get', 'orders.create'],
            ['get', 'orders.show'],
            ['get', 'orders.edit'],
            ['post', 'orders.store'],
            ['put', 'orders.update'],
            ['post', 'orders.status.update'],
            ['put', 'orders.driver.update'],
            ['post', 'orders.cancel'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $order = Order::factory()->create();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['orders.show', 'orders.edit', 'orders.update', 'orders.status.update', 'orders.driver.update', 'orders.cancel'], true) ? $order->id : []))
            ->assertForbidden();
    }

    public function test_server_owned_totals_and_lifecycle_fields_cannot_be_posted(): void
    {
        $data = $this->payload();
        $data['subtotal'] = '1.00';
        $data['total'] = '1.00';
        $data['status'] = 'delivered';
        $data['order_number'] = 'FORGED';

        $this->actingAs($this->actingAsAdmin(['add_order']), 'admin')
            ->post(route('orders.store'), $data)
            ->assertRedirect()
            ->assertSessionHasErrors(['subtotal', 'total', 'status', 'order_number']);

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_snapshot_fields_cannot_be_posted_inside_items(): void
    {
        $data = $this->payload();
        $data['items'][0]['line_total'] = '1.00';
        $data['items'][0]['product_name'] = 'FORGED';

        $this->actingAs($this->actingAsAdmin(['add_order']), 'admin')
            ->post(route('orders.store'), $data)
            ->assertRedirect()->assertSessionHasErrors('items.0');

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_customer_and_driver_ids_must_have_the_correct_account_type(): void
    {
        $data = $this->payload();
        [$data['customer_id'], $data['driver_id']] = [$data['driver_id'], $data['customer_id']];

        $this->actingAs($this->actingAsAdmin(['add_order']), 'admin')
            ->post(route('orders.store'), $data)
            ->assertRedirect()->assertSessionHasErrors(['customer_id', 'driver_id']);

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_invalid_money_quantity_and_product_return_session_errors(): void
    {
        $data = $this->payload();
        $data['delivery_fee'] = '-1.00';
        $data['payment_status'] = 'invented';
        $data['items'][0] = ['product_id' => 999999, 'quantity' => 0, 'unit_price' => '1.001'];

        $this->actingAs($this->actingAsAdmin(['add_order']), 'admin')
            ->post(route('orders.store'), $data)
            ->assertRedirect()->assertSessionHasErrors([
                'delivery_fee', 'payment_status', 'items.0.product_id', 'items.0.quantity', 'items.0.unit_price',
            ]);

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_discount_and_money_overflow_fail_cross_field_validation(): void
    {
        $data = $this->payload();
        $data['discount_total'] = '100.00';
        $this->actingAs($this->actingAsAdmin(['add_order']), 'admin');

        $this->post(route('orders.store'), $data)->assertRedirect()->assertSessionHasErrors('discount_total');

        $data['discount_total'] = '0.00';
        $data['items'][0]['unit_price'] = '9999999999.99';
        $data['items'][0]['quantity'] = 2;
        $this->post(route('orders.store'), $data)->assertRedirect()->assertSessionHasErrors('items.0.quantity');

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_invalid_index_filters_are_rejected_without_running_the_query(): void
    {
        $this->actingAs($this->actingAsAdmin(['view_order']), 'admin')
            ->get(route('orders.index', [
                'status' => 'unknown', 'payment_status' => 'unknown', 'page' => 0,
                'per_page' => 101, 'from' => '2026-11-20', 'to' => '2026-11-19',
            ]))->assertRedirect()->assertSessionHasErrors(['status', 'payment_status', 'page', 'per_page', 'to']);
    }

    public function test_missing_order_returns_not_found(): void
    {
        $this->actingAs($this->actingAsAdmin(['view_order']), 'admin')
            ->get(route('orders.show', 999999))->assertNotFound();
    }

    public function test_order_routes_have_no_hard_delete_endpoint(): void
    {
        $this->assertFalse(Route::has('orders.destroy'));
        $order = Order::factory()->create();
        $this->actingAs($this->actingAsAdmin(['edit_order']), 'admin')
            ->delete(route('orders.show', $order->id))->assertStatus(405);
        $this->assertDatabaseHas('orders', ['id' => $order->id]);
    }
}
