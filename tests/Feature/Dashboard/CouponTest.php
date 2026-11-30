<?php

namespace Tests\Feature\Dashboard;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductDiscount;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class CouponTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function coupon(array $overrides = []): ProductDiscount
    {
        $product = Product::create([
            'name' => 'Test Product',
            'description_en' => 'desc en',
            'description_ar' => 'desc ar',
            'sku' => 'TEST-SKU',
            'price' => 100.00,
            'stock_quantity' => 10,
            'stock_status' => '0',
            'status' => 1,
            'unit_id' => Unit::create(['name' => 'Piece'])->id,
            'category_id' => Category::factory()->create()->id,
        ]);

        $coupon = new ProductDiscount();
        $coupon->forceFill(array_merge([
            'product_id' => $product->id,
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'discount_type' => 'percent',
            'discount_value' => 10.00,
        ], $overrides))->save();

        return $coupon;
    }

    private function couponPayload(): array
    {
        $product = Product::create([
            'name' => 'Payload Product',
            'description_en' => 'desc en',
            'description_ar' => 'desc ar',
            'sku' => 'PAYLOAD-SKU',
            'price' => 200.00,
            'stock_quantity' => 5,
            'stock_status' => '0',
            'status' => 1,
            'unit_id' => Unit::create(['name' => 'Piece'])->id,
            'category_id' => Category::factory()->create()->id,
        ]);

        return [
            'product_id' => $product->id,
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
                ->has('coupons', 1)
                ->where('coupons.0.id', $coupon->id)
                ->where('coupons.0.product_name', 'Test Product')
                ->where('coupons.0.discount_type', 'percent'));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('coupons.index'))->assertForbidden();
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

        $this->assertDatabaseHas('product_discounts', [
            'discount_type' => 'fixed',
            'discount_value' => 5.00,
        ]);
    }

    public function test_show_and_edit_display_coupon_and_products(): void
    {
        $coupon = $this->coupon();
        $admin = $this->actingAs($this->actingAsAdmin(['view_coupon', 'edit_coupon']), 'admin');

        $admin->get(route('coupons.show', $coupon->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Coupons/Show')
                ->where('coupon.id', $coupon->id));
        $admin->get(route('coupons.edit', $coupon->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Coupons/Edit')
                ->has('products')
                ->where('coupon.id', $coupon->id));
    }

    public function test_update_changes_coupon_fields(): void
    {
        $coupon = $this->coupon();
        $product = Product::create([
            'name' => 'Update Product',
            'description_en' => 'desc en',
            'description_ar' => 'desc ar',
            'sku' => 'UPDATE-SKU',
            'price' => 300.00,
            'stock_quantity' => 3,
            'stock_status' => '0',
            'status' => 1,
            'unit_id' => Unit::create(['name' => 'Piece'])->id,
            'category_id' => Category::factory()->create()->id,
        ]);

        $this->actingAs($this->actingAsAdmin(['edit_coupon']), 'admin')->put(route('coupons.update', $coupon->id), [
            'product_id' => $product->id,
            'start_date' => '2026-03-01',
            'end_date' => '2026-03-31',
            'discount_type' => 'fixed',
            'discount_value' => 15.00,
        ])->assertRedirect(route('coupons.index'))->assertSessionHas('edit-success');

        $coupon->refresh();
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
