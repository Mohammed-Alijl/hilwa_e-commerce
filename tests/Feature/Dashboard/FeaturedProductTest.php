<?php

namespace Tests\Feature\Dashboard;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductFeatured;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class FeaturedProductTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function featuredProduct(array $overrides = [], string $productName = 'Test Product', string $sku = 'TEST-SKU'): ProductFeatured
    {
        $product = Product::create([
            'name' => $productName,
            'description_en' => 'desc en',
            'description_ar' => 'desc ar',
            'sku' => $sku,
            'price' => 100.00,
            'stock_quantity' => 10,
            'stock_status' => '0',
            'status' => 1,
            'unit_id' => Unit::create(['name' => 'Piece'])->id,
            'category_id' => Category::create([
                'name' => 'Test Category',
                'display_order' => 1,
                'color_code' => '#000000',
            ])->id,
        ]);

        $featured = new ProductFeatured();
        $featured->forceFill(array_merge([
            'product_id' => $product->id,
            'start_at' => '2026-01-01',
            'end_at' => '2026-12-31',
            'display_order' => 1,
            'status' => true,
        ], $overrides))->save();

        return $featured;
    }

    private function featuredProductPayload(): array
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
            'category_id' => Category::create([
                'name' => 'Payload Category',
                'display_order' => 1,
                'color_code' => '#000000',
            ])->id,
        ]);

        return [
            'product_id' => $product->id,
            'start_at' => '2026-02-01',
            'end_at' => '2026-02-28',
            'display_order' => 2,
            'status' => true,
        ];
    }

    public function test_index_lists_featured_products_and_requires_permission(): void
    {
        $featured = $this->featuredProduct();

        $this->actingAs($this->actingAsAdmin(['view_marketing']), 'admin')->get(route('featured-products.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/FeaturedProducts/Index')
                ->has('featuredProducts.data', 1)
                ->where('featuredProducts.data.0.id', $featured->id)
                ->where('featuredProducts.data.0.product_name', 'Test Product')
                ->where('featuredProducts.data.0.status', true)
                ->where('filters.search', '')
                ->where('filters.per_page', 15)
                ->where('filters.page', 1));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('featured-products.index'))->assertForbidden();
    }

    public function test_index_searches_by_product_name(): void
    {
        $matching = $this->featuredProduct([], 'Searchable Alpha', 'SKU-A');
        $this->featuredProduct([], 'Other Beta', 'SKU-B');

        $this->actingAs($this->actingAsAdmin(['view_marketing']), 'admin')
            ->get(route('featured-products.index', ['search' => 'Searchable']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('featuredProducts.data', 1)
                ->where('featuredProducts.data.0.id', $matching->id)
                ->where('filters.search', 'Searchable'));
    }

    public function test_index_paginates_with_the_requested_page_size(): void
    {
        foreach (range(1, 5) as $index) {
            $this->featuredProduct([], "Product {$index}", "SKU-{$index}");
        }

        $this->actingAs($this->actingAsAdmin(['view_marketing']), 'admin')
            ->get(route('featured-products.index', ['per_page' => 2, 'page' => 2]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('featuredProducts.data', 2)
                ->where('featuredProducts.total', 5)
                ->where('featuredProducts.current_page', 2)
                ->where('featuredProducts.per_page', 2)
                ->where('filters.per_page', 2)
                ->where('filters.page', 2));
    }

    public function test_create_shows_product_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_marketing']), 'admin')->get(route('featured-products.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/FeaturedProducts/Create')
                ->has('products'));
    }

    public function test_store_creates_featured_product_and_returns_success(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_marketing']), 'admin')->post(route('featured-products.store'), $this->featuredProductPayload())
            ->assertRedirect(route('featured-products.index'))->assertSessionHas('add-success');

        $this->assertDatabaseHas('product_featureds', [
            'display_order' => 2,
            'status' => true,
        ]);
    }

    public function test_show_and_edit_display_featured_product_and_products(): void
    {
        $featured = $this->featuredProduct();
        $admin = $this->actingAs($this->actingAsAdmin(['view_marketing', 'edit_marketing']), 'admin');

        $admin->get(route('featured-products.show', $featured->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/FeaturedProducts/Show')
                ->where('featuredProduct.id', $featured->id));
        $admin->get(route('featured-products.edit', $featured->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/FeaturedProducts/Edit')
                ->has('products')
                ->where('featuredProduct.id', $featured->id));
    }

    public function test_update_changes_featured_product_fields(): void
    {
        $featured = $this->featuredProduct();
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
            'category_id' => Category::create([
                'name' => 'Update Category',
                'display_order' => 1,
                'color_code' => '#000000',
            ])->id,
        ]);

        $this->actingAs($this->actingAsAdmin(['edit_marketing']), 'admin')->put(route('featured-products.update', $featured->id), [
            'product_id' => $product->id,
            'start_at' => '2026-03-01',
            'end_at' => '2026-03-31',
            'display_order' => 5,
            'status' => false,
        ])->assertRedirect(route('featured-products.index'))->assertSessionHas('edit-success');

        $featured->refresh();
        $this->assertSame($product->id, $featured->product_id);
        $this->assertSame('2026-03-01', $featured->start_at);
        $this->assertSame('2026-03-31', $featured->end_at);
        $this->assertSame(5, $featured->display_order);
        $this->assertSame(0, $featured->status);
    }

    public function test_destroy_removes_featured_product(): void
    {
        $featured = $this->featuredProduct();

        $this->actingAs($this->actingAsAdmin(['delete_marketing']), 'admin')->delete(route('featured-products.destroy', $featured->id))
            ->assertRedirect(route('featured-products.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($featured);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'featured-products.index'],
            ['get', 'featured-products.create'],
            ['get', 'featured-products.show'],
            ['get', 'featured-products.edit'],
            ['post', 'featured-products.store'],
            ['put', 'featured-products.update'],
            ['delete', 'featured-products.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $featured = $this->featuredProduct();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['featured-products.show', 'featured-products.edit', 'featured-products.update', 'featured-products.destroy'], true) ? $featured->id : []))
            ->assertForbidden();
    }
}
