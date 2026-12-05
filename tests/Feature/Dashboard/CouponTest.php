<?php

namespace Tests\Feature\Dashboard;

use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class CouponTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function product(string $name = 'Test Product', string $sku = 'TEST-SKU', int $status = 1): Product
    {
        return Product::create([
            'name' => $name,
            'description_en' => 'desc en',
            'description_ar' => 'desc ar',
            'sku' => $sku,
            'price' => 100.00,
            'stock_quantity' => 10,
            'stock_status' => '0',
            'status' => $status,
            'unit_id' => Unit::create(['name' => 'Piece'])->id,
            'category_id' => Category::factory()->create()->id,
        ]);
    }

    private function coupon(array $overrides = [], string $productName = 'Test Product', string $sku = 'TEST-SKU'): Coupon
    {
        return Coupon::create(array_merge([
            'code' => strtoupper(str_replace(' ', '-', $productName)),
            'product_id' => $this->product($productName, $sku)->id,
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'discount_type' => 'percent',
            'discount_value' => 10.00,
        ], $overrides));
    }

    private function couponPayload(): array
    {
        return [
            'code' => 'PAYLOAD5',
            'product_id' => $this->product('Payload Product', 'PAYLOAD-SKU')->id,
            'start_date' => '2026-02-01',
            'end_date' => '2026-02-28',
            'discount_type' => 'fixed',
            'discount_value' => 5.00,
        ];
    }

    public function test_index_lists_coupons_and_requires_permission(): void
    {
        $coupon = $this->coupon();

        $this->actingAs($this->actingAsAdmin(['view_coupon']), 'admin')->get(route('coupons.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Coupons/Index')
                ->has('coupons.data', 1)
                ->where('coupons.data.0.id', $coupon->id)
                ->where('coupons.data.0.code', 'TEST-PRODUCT')
                ->where('coupons.data.0.product_name', 'Test Product')
                ->where('coupons.data.0.discount_type', 'percent')
                ->where('filters.search', '')
                ->where('filters.per_page', 15)
                ->where('filters.page', 1));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('coupons.index'))->assertForbidden();
    }

    public function test_index_searches_by_product_name(): void
    {
        $matching = $this->coupon([], 'Searchable Alpha', 'SKU-A');
        $this->coupon([], 'Other Beta', 'SKU-B');

        $this->actingAs($this->actingAsAdmin(['view_coupon']), 'admin')
            ->get(route('coupons.index', ['search' => 'Searchable']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('coupons.data', 1)
                ->where('coupons.data.0.id', $matching->id)
                ->where('filters.search', 'Searchable'));
    }

    public function test_index_searches_by_code(): void
    {
        $matching = $this->coupon(['code' => 'SAVE-ALPHA'], 'Alpha Product', 'SKU-A');
        $this->coupon(['code' => 'OTHER-BETA'], 'Beta Product', 'SKU-B');

        $this->actingAs($this->actingAsAdmin(['view_coupon']), 'admin')
            ->get(route('coupons.index', ['search' => 'SAVE-ALPHA']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('coupons.data', 1)
                ->where('coupons.data.0.id', $matching->id));
    }

    public function test_index_paginates_with_the_requested_page_size(): void
    {
        foreach (range(1, 5) as $index) {
            $this->coupon([], "Product {$index}", "SKU-{$index}");
        }

        $this->actingAs($this->actingAsAdmin(['view_coupon']), 'admin')
            ->get(route('coupons.index', ['per_page' => 2, 'page' => 2]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('coupons.data', 2)
                ->where('coupons.total', 5)
                ->where('coupons.current_page', 2)
                ->where('coupons.per_page', 2)
                ->where('filters.per_page', 2)
                ->where('filters.page', 2));
    }

    public function test_create_shows_product_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_coupon']), 'admin')->get(route('coupons.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Coupons/Create')
                ->has('products'));
    }

    public function test_store_creates_coupon_and_returns_success(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_coupon']), 'admin')->post(route('coupons.store'), $this->couponPayload())
            ->assertRedirect(route('coupons.index'))->assertSessionHas('add-success');

        $this->assertDatabaseHas('coupons', [
            'code' => 'PAYLOAD5',
            'discount_type' => 'fixed',
            'discount_value' => 5.00,
        ]);
    }

    public function test_store_rejects_a_percent_above_one_hundred_or_a_zero_value(): void
    {
        $admin = $this->actingAs($this->actingAsAdmin(['add_coupon']), 'admin');

        $admin->post(route('coupons.store'), array_merge($this->couponPayload(), [
            'discount_type' => 'percent',
            'discount_value' => 150,
        ]))->assertRedirect()->assertSessionHasErrors('discount_value');

        $admin->post(route('coupons.store'), array_merge($this->couponPayload(), [
            'discount_value' => 0,
        ]))->assertRedirect()->assertSessionHasErrors('discount_value');

        $this->assertDatabaseCount('coupons', 0);
    }

    public function test_store_rejects_a_duplicate_code(): void
    {
        $this->coupon(['code' => 'TAKEN']);

        $this->actingAs($this->actingAsAdmin(['add_coupon']), 'admin')
            ->post(route('coupons.store'), array_merge($this->couponPayload(), ['code' => 'TAKEN']))
            ->assertRedirect()->assertSessionHasErrors('code');

        $this->assertDatabaseCount('coupons', 1);
    }

    public function test_update_rejects_a_percent_above_one_hundred(): void
    {
        $coupon = $this->coupon();

        $this->actingAs($this->actingAsAdmin(['edit_coupon']), 'admin')
            ->put(route('coupons.update', $coupon->id), [
                'code' => $coupon->code,
                'product_id' => $coupon->product_id,
                'start_date' => '2026-01-01',
                'end_date' => '2026-12-31',
                'discount_type' => 'percent',
                'discount_value' => 150,
            ])->assertRedirect()->assertSessionHasErrors('discount_value');

        $this->assertSame(10.0, (float) $coupon->fresh()->discount_value);
    }

    public function test_update_rejects_another_coupons_code(): void
    {
        $coupon = $this->coupon();
        $this->coupon(['code' => 'OTHER-CODE'], 'Other Product', 'OTHER-SKU');

        $this->actingAs($this->actingAsAdmin(['edit_coupon']), 'admin')
            ->put(route('coupons.update', $coupon->id), ['code' => 'OTHER-CODE'])
            ->assertRedirect()->assertSessionHasErrors('code');

        $this->assertSame('TEST-PRODUCT', $coupon->fresh()->code);
    }

    public function test_show_and_edit_display_coupon_and_products(): void
    {
        $coupon = $this->coupon();
        $admin = $this->actingAs($this->actingAsAdmin(['view_coupon', 'edit_coupon']), 'admin');

        $admin->get(route('coupons.show', $coupon->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Coupons/Show')
                ->where('coupon.id', $coupon->id)
                ->where('coupon.code', 'TEST-PRODUCT'));
        $admin->get(route('coupons.edit', $coupon->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Coupons/Edit')
                ->has('products')
                ->where('coupon.id', $coupon->id)
                ->where('coupon.code', 'TEST-PRODUCT'));
    }

    public function test_edit_keeps_the_current_product_when_it_is_inactive(): void
    {
        $product = $this->product('Inactive Product', 'INACTIVE-SKU', 0);
        $coupon = Coupon::create([
            'code' => 'INACTIVE5',
            'product_id' => $product->id,
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'discount_type' => 'percent',
            'discount_value' => 10.00,
        ]);

        $this->actingAs($this->actingAsAdmin(['edit_coupon']), 'admin')
            ->get(route('coupons.edit', $coupon->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('products.0.id', $product->id));
    }

    public function test_update_changes_coupon_fields(): void
    {
        $coupon = $this->coupon();
        $product = $this->product('Update Product', 'UPDATE-SKU');

        $this->actingAs($this->actingAsAdmin(['edit_coupon']), 'admin')->put(route('coupons.update', $coupon->id), [
            'code' => 'UPDATED5',
            'product_id' => $product->id,
            'start_date' => '2026-03-01',
            'end_date' => '2026-03-31',
            'discount_type' => 'fixed',
            'discount_value' => 15.00,
        ])->assertRedirect(route('coupons.index'))->assertSessionHas('edit-success');

        $coupon->refresh();
        $this->assertSame('UPDATED5', $coupon->code);
        $this->assertSame($product->id, $coupon->product_id);
        $this->assertSame('2026-03-01', $coupon->start_date);
        $this->assertSame('2026-03-31', $coupon->end_date);
        $this->assertSame('fixed', $coupon->discount_type);
        $this->assertSame(15.00, $coupon->discount_value);
    }

    public function test_destroy_removes_coupon(): void
    {
        $coupon = $this->coupon();

        $this->actingAs($this->actingAsAdmin(['delete_coupon']), 'admin')->delete(route('coupons.destroy', $coupon->id))
            ->assertRedirect(route('coupons.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($coupon);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'coupons.index'],
            ['get', 'coupons.create'],
            ['get', 'coupons.show'],
            ['get', 'coupons.edit'],
            ['post', 'coupons.store'],
            ['put', 'coupons.update'],
            ['delete', 'coupons.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $coupon = $this->coupon();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['coupons.show', 'coupons.edit', 'coupons.update', 'coupons.destroy'], true) ? $coupon->id : []))
            ->assertForbidden();
    }
}
