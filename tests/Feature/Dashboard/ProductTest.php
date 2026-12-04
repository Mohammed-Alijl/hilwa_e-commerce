<?php

namespace Tests\Feature\Dashboard;

use App\Interfaces\ProductRepositoryInterface;
use App\Models\Attribute;
use App\Models\AttributeValue;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductDiscount;
use App\Models\ProductFeatured;
use App\Models\ProductImage;
use App\Models\Unit;
use App\Models\Variant;
use App\Repositories\ProductRepository;
use App\Services\ProductService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\Concerns\ActingAsAdmin;
use Tests\Concerns\IsolatesImageUploads;
use Tests\TestCase;

class ProductTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin, IsolatesImageUploads;

    private function unit(): Unit
    {
        return Unit::create(['name' => ['en' => 'Kilogram']]);
    }

    private function category(): Category
    {
        return Category::factory()->create();
    }

    private function product(array $overrides = []): Product
    {
        $product = new Product();
        $product->setTranslation('name', 'en', 'Existing Product');
        $product->setTranslation('name', 'ar', 'منتج قديم');
        $product->fill(array_merge([
            'description_en' => 'Old description',
            'description_ar' => 'وصف قديم',
            'sku' => 'OLD-1',
            'weight_in_points' => 1,
            'price' => 100,
            'special_price' => 80,
            'min_quantity' => 1,
            'max_quantity' => 10,
            'category_id' => $this->category()->id,
            'unit_id' => $this->unit()->id,
            'status' => 1,
            'show_customer_app' => 1,
            'stock_quantity' => 20,
            'stock_status' => '0',
        ], $overrides))->save();
        ProductImage::create(['product_id' => $product->id, 'name' => 'existing.png']);

        return $product;
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'product_type' => 'simple',
            'name_en' => 'New Product',
            'name_ar' => 'منتج جديد',
            'description_en' => 'Description',
            'description_ar' => 'وصف',
            'sku' => 'SKU-1',
            'weight_in_points' => 1,
            'price' => 100,
            'spacial_price' => 80,
            'min_quantity' => 1,
            'max_quantity' => 10,
            'category_id' => $this->category()->id,
            'unit_id' => $this->unit()->id,
            'status' => 1,
            'show_customer_app' => 1,
            'stock_quantity' => 20,
            'stock_status' => '0',
        ], $overrides);
    }

    public function test_index_lists_products(): void
    {
        $product = $this->product();

        $this->actingAs($this->actingAsAdmin(['view_product']), 'admin')->get(route('products.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Products/Index')
                ->has('products.data', 1)
                ->where('products.data.0.id', $product->id)
                ->where('products.data.0.sku', $product->sku)
                ->where('products.data.0.stock_quantity', $product->stock_quantity)
                ->where('products.data.0.status', true)
                ->where('filters.search', '')
                ->where('filters.per_page', 15));
    }

    public function test_index_exposes_catalog_summary_for_the_react_table(): void
    {
        $product = $this->product();

        $this->actingAs($this->actingAsAdmin(['view_product']), 'admin')->get(route('products.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Products/Index')
                ->where('products.data.0.name', 'Existing Product')
                ->where('products.data.0.category', $product->category->name)
                ->where('products.data.0.unit', $product->unit->name)
                ->where('products.data.0.effective_price', fn ($price) => (float) $price === 80.0)
                ->where('products.data.0.weight_in_points', fn ($weight) => (float) $weight === 1.0)
                ->where('products.data.0.image_url', asset('img/products/existing.png')))
            ->assertInertia(fn (Assert $page) => $page->has('products.data.0', fn (Assert $product) => $product
                ->hasAll(['id', 'name', 'sku', 'price', 'special_price', 'effective_price', 'stock_quantity', 'stock_status', 'status', 'weight_in_points', 'category', 'unit', 'image_url'])
                ->etc()));
    }

    public function test_index_searches_products_by_name_or_sku_and_paginates(): void
    {
        $this->product(['sku' => 'CLO-1']);
        $shirt = $this->product(['sku' => 'SHOE-1']);
        $shirt->setTranslation('name', 'en', 'Sneakers');
        $shirt->save();
        $this->product(['sku' => 'CLO-2']);

        $admin = $this->actingAs($this->actingAsAdmin(['view_product']), 'admin');

        $admin->get(route('products.index', ['search' => 'CLO', 'per_page' => 1]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Products/Index')
                ->has('products.data', 1)
                ->where('products.data.0.sku', 'CLO-1')
                ->where('products.total', 2)
                ->where('products.last_page', 2)
                ->where('filters.search', 'CLO')
                ->where('filters.per_page', 1));

        $admin->get(route('products.index', ['search' => 'SHOE']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('products.data', 1)
                ->where('products.data.0.sku', 'SHOE-1'));

        $admin->get(route('products.index', ['search' => 'Sneakers']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('products.data', 1)
                ->where('products.data.0.sku', 'SHOE-1'));
    }

    public function test_show_and_edit_expose_full_product_relations(): void
    {
        $product = $this->product();
        $related = $this->product(['sku' => 'RELATED-2']);
        $city = \App\Models\City::firstOrFail();
        $attribute = Attribute::create(['name' => ['en' => 'Color'], 'status' => 1, 'display_order' => 1]);
        $value = AttributeValue::create(['attribute_id' => $attribute->id, 'name' => 'Red']);
        $product->attributes()->attach($attribute->id);
        $product->options()->attach($value->id);
        $product->cities()->attach($city->id);
        DB::table('related_products')->insert([
            'product_id' => $product->id,
            'related_product_id' => $related->id,
        ]);
        ProductDiscount::create([
            'product_id' => $product->id, 'discount_type' => 'fixed', 'discount_value' => 5,
            'start_date' => '2026-01-01', 'end_date' => '2026-01-31',
        ]);
        ProductFeatured::create([
            'product_id' => $product->id, 'start_at' => '2026-02-01', 'end_at' => '2026-02-28',
            'display_order' => 3, 'status' => 1,
        ]);
        $variant = Variant::create([
            'product_id' => $product->id, 'price' => 55, 'quantity' => 7, 'image' => 'variant.png',
        ]);
        DB::table('attribute_variant')->insert([
            'attribute_id' => $attribute->id,
            'variant_id' => $variant->id,
            'attribute_value_id' => $value->id,
        ]);

        $admin = $this->actingAs($this->actingAsAdmin(['view_product', 'edit_product']), 'admin');

        $admin->get(route('products.show', $product->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Products/Show')
                ->where('product.name_en', 'Existing Product')
                ->where('product.name_ar', 'منتج قديم')
                ->where('product.description_en', 'Old description')
                ->where('product.description_ar', 'وصف قديم')
                ->where('product.category_id', $product->category_id)
                ->where('product.unit_id', $product->unit_id)
                ->where('product.min_quantity', 1)
                ->where('product.max_quantity', 10)
                ->where('product.show_customer_app', true)
                ->where('product.images.0.url', asset('img/products/existing.png'))
                ->where('product.discounts.0.discount_type', 'fixed')
                ->where('product.discounts.0.start_date', '2026-01-01')
                ->where('product.featured.display_order', 3)
                ->where('product.cities.0.id', $city->id)
                ->where('product.related_products.0.id', $related->id)
                ->where('product.attributes.0.id', $attribute->id)
                ->where('product.options.0', $value->id)
                ->where('product.variants.0.values.0.name', 'Red')
                ->where('isComplex', true));

        $admin->get(route('products.edit', $product->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Products/Edit')
                ->where('product.id', $product->id)
                ->where('product.images.0.name', 'existing.png')
                ->where('attributes.0.values.0.name', 'Red')
                ->where('cities.0.state_id', $city->state_id));
    }

    public function test_create_shows_all_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_product']), 'admin')->get(route('products.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Products/Create')
                ->has('categories')
                ->has('units')
                ->has('products')
                ->has('states')
                ->has('cities')
                ->has('attributes'));
    }

    public function test_store_creates_translations_and_maps_spacial_price_typo(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_product']), 'admin')->post(route('products.store'),
            $this->payload(['images' => [$this->pngUpload('product.png')]])
        )->assertRedirect(route('products.index'))->assertSessionHas('add-success');

        $product = Product::where('sku', 'SKU-1')->firstOrFail();
        $this->assertSame('New Product', $product->getTranslation('name', 'en'));
        $this->assertSame('منتج جديد', $product->getTranslation('name', 'ar'));
        $this->assertEquals(80, $product->special_price);
        $this->assertSame('Description', $product->description_en);
        $this->assertSame(20, $product->stock_quantity);
        $this->assertSame(1, (int) $product->status);
    }

    public function test_store_uploads_images_into_img_products(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_product']), 'admin')->post(route('products.store'),
            $this->payload(['images' => [$this->pngUpload('first.png'), $this->pngUpload('second.png')]])
        )->assertRedirect(route('products.index'))->assertSessionHas('add-success');

        $product = Product::where('sku', 'SKU-1')->firstOrFail();
        $this->assertCount(2, ProductImage::where('product_id', $product->id)->get());
        foreach ($product->images as $image) {
            $this->assertFileExists('img/products/'.$image->name);
        }
    }

    public function test_store_parses_discount_dates_and_writes_related_data(): void
    {
        $related = $this->product(['sku' => 'RELATED-1']);
        $city = \App\Models\City::firstOrFail();

        $this->actingAs($this->actingAsAdmin(['add_product']), 'admin')->post(route('products.store'),
            $this->payload([
                'images' => [$this->pngUpload()],
                'discount_type' => ['fixed'],
                'discount_value' => ['12.5'],
                'discount_date' => ['2026-02-01 to 2026-02-28'],
                'cities' => [$city->id],
                'featured_date' => '2026-03-01 to 2026-03-31',
                'display_order' => 3,
                'featured_status' => 1,
                'related_products' => [$related->id],
            ])
        )->assertRedirect(route('products.index'))->assertSessionHas('add-success');

        $product = Product::where('sku', 'SKU-1')->firstOrFail();
        $discount = ProductDiscount::where('product_id', $product->id)->firstOrFail();
        $this->assertSame('fixed', $discount->discount_type);
        $this->assertEquals(12.5, $discount->discount_value);
        $this->assertSame('2026-02-01', $discount->start_date);
        $this->assertSame('2026-02-28', $discount->end_date);

        $this->assertTrue($product->cities->contains($city));
        $this->assertSame(1, DB::table('related_products')
            ->where('product_id', $product->id)->where('related_product_id', $related->id)->count());
        $featured = ProductFeatured::where('product_id', $product->id)->firstOrFail();
        $this->assertSame('2026-03-01', $featured->start_at);
        $this->assertSame('2026-03-31', $featured->end_at);
        $this->assertSame(3, $featured->display_order);
    }

    public function test_show_and_edit_flag_complex_products(): void
    {
        $product = $this->product();
        $product->attributes()->attach(Attribute::create(['name' => ['en' => 'Color'], 'status' => 1, 'display_order' => 1])->id);
        $admin = $this->actingAs($this->actingAsAdmin(['view_product', 'edit_product']), 'admin');

        $admin->get(route('products.show', $product->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Products/Show')
                ->where('product.id', $product->id)
                ->where('isComplex', true));

        $admin->get(route('products.edit', $product->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Products/Edit')
                ->where('product.id', $product->id)
                ->where('isComplex', true)
                ->has('categories')
                ->has('attributes'));
    }

    public function test_update_changes_translations_and_fields(): void
    {
        $product = $this->product();

        $this->actingAs($this->actingAsAdmin(['edit_product']), 'admin')->put(route('products.update', $product->id),
            $this->payload([
                'name_en' => 'Renamed', 'name_ar' => 'معدل', 'sku' => 'NEW-SKU',
                'price' => 150, 'spacial_price' => 90,
            ])
        )->assertRedirect(route('products.index'))->assertSessionHas('edit-success');

        $product->refresh();
        $this->assertSame('Renamed', $product->getTranslation('name', 'en'));
        $this->assertSame('معدل', $product->getTranslation('name', 'ar'));
        $this->assertSame('NEW-SKU', $product->sku);
        $this->assertEquals(90, $product->special_price);
    }

    public function test_update_replaces_images_and_discounts(): void
    {
        $product = $this->product();
        mkdir('img/products', 0777, true);
        $this->pngUpload('old.png')->move('img/products', 'old-product.png');
        ProductImage::create(['product_id' => $product->id, 'name' => 'old-product.png']);
        ProductDiscount::create([
            'product_id' => $product->id, 'discount_type' => 'fixed', 'discount_value' => 5,
            'start_date' => '2025-01-01', 'end_date' => '2025-01-31',
        ]);

        $this->actingAs($this->actingAsAdmin(['edit_product']), 'admin')->put(route('products.update', $product->id),
            $this->payload([
                'images' => [$this->pngUpload('new.png')],
                'discount_type' => ['percent'], 'discount_value' => ['15'],
                'discount_date' => ['2026-04-01 to 2026-04-30'],
            ])
        )->assertRedirect(route('products.index'))->assertSessionHas('edit-success');

        $this->assertFileDoesNotExist('img/products/old-product.png');
        $this->assertCount(1, ProductImage::where('product_id', $product->id)->get());
        $discount = ProductDiscount::where('product_id', $product->id)->firstOrFail();
        $this->assertSame('percent', $discount->discount_type);
        $this->assertSame('2026-04-01', $discount->start_date);
    }

    public function test_update_removes_all_discounts_when_none_are_sent(): void
    {
        $product = $this->product();
        ProductDiscount::create([
            'product_id' => $product->id, 'discount_type' => 'fixed', 'discount_value' => 5,
            'start_date' => '2025-01-01', 'end_date' => '2025-01-31',
        ]);

        $this->actingAs($this->actingAsAdmin(['edit_product']), 'admin')->put(route('products.update', $product->id),
            $this->payload()
        )->assertRedirect(route('products.index'))->assertSessionHas('edit-success');

        $this->assertSame(0, ProductDiscount::where('product_id', $product->id)->count());
    }

    public function test_update_removes_featured_when_disabled(): void
    {
        $product = $this->product();
        ProductFeatured::create([
            'product_id' => $product->id, 'start_at' => '2025-01-01', 'end_at' => '2025-01-31',
            'display_order' => 1, 'status' => 1,
        ]);

        $this->actingAs($this->actingAsAdmin(['edit_product']), 'admin')->put(route('products.update', $product->id),
            $this->payload()
        )->assertRedirect(route('products.index'))->assertSessionHas('edit-success');

        $this->assertSame(0, ProductFeatured::where('product_id', $product->id)->count());
    }

    public function test_update_keeps_old_image_when_a_later_write_fails(): void
    {
        $product = $this->product();
        mkdir('img/products', 0777, true);
        $this->pngUpload('old.png')->move('img/products', 'keep-me.png');
        ProductImage::create(['product_id' => $product->id, 'name' => 'keep-me.png']);

        $repository = Mockery::mock(ProductRepository::class)->makePartial();
        $repository->shouldReceive('syncCities')->andThrow(new RuntimeException('write failed'));
        $this->app->instance(ProductRepositoryInterface::class, $repository);

        try {
            $this->app->make(ProductService::class)->updateWithRelations($product->id,
                $this->payload(['images' => [$this->pngUpload('new.png')]]));
            $this->fail('Expected the later write failure to abort the update');
        } catch (RuntimeException $e) {
            $this->assertSame('write failed', $e->getMessage());
        }

        $this->assertFileExists('img/products/keep-me.png');
        $this->assertDatabaseHas('product_images', ['product_id' => $product->id, 'name' => 'keep-me.png']);
    }

    public function test_complex_product_creates_variants_and_attribute_links(): void
    {
        $attribute = Attribute::create(['name' => ['en' => 'Color'], 'status' => 1, 'display_order' => 1]);
        $value = AttributeValue::create(['attribute_id' => $attribute->id, 'name' => 'Red']);

        $this->actingAs($this->actingAsAdmin(['add_product']), 'admin')->post(route('products.store'),
            $this->payload([
                'product_type' => 'complex',
                'images' => [$this->pngUpload()],
                'attribute_id' => [$attribute->id],
                'attribute_value_id' => [$value->id],
                'variant_price' => [55],
                'variant_quantity' => [7],
                'variant_image' => [$this->pngUpload('variant.png')],
                'AttributeValues' => ['Red'],
            ])
        )->assertRedirect(route('products.index'))->assertSessionHas('add-success');

        $product = Product::where('sku', 'SKU-1')->firstOrFail();
        $variant = Variant::where('product_id', $product->id)->firstOrFail();
        $this->assertEquals(55, $variant->price);
        $this->assertSame(7, $variant->quantity);
        $this->assertFileExists('img/variants/'.$variant->image);
        $this->assertSame(1, DB::table('attribute_variant')->where('variant_id', $variant->id)->count());
        $this->assertTrue($product->attributes->contains($attribute));
        $this->assertTrue($product->options->contains($value));
    }

    public function test_destroy_removes_product_and_dependent_rows(): void
    {
        $product = $this->product();
        ProductImage::create(['product_id' => $product->id, 'name' => 'gone.png']);
        ProductDiscount::create([
            'product_id' => $product->id, 'discount_type' => 'fixed', 'discount_value' => 5,
            'start_date' => '2025-01-01', 'end_date' => '2025-01-31',
        ]);
        ProductFeatured::create([
            'product_id' => $product->id, 'start_at' => '2025-01-01', 'end_at' => '2025-01-31',
            'display_order' => 1, 'status' => 1,
        ]);

        $this->actingAs($this->actingAsAdmin(['edit_product']), 'admin')->delete(route('products.destroy', $product->id))
            ->assertRedirect()->assertSessionHas('delete-success');

        $this->assertModelMissing($product);
        $this->assertSame(0, ProductImage::where('product_id', $product->id)->count());
        $this->assertSame(0, ProductDiscount::where('product_id', $product->id)->count());
        $this->assertSame(0, ProductFeatured::where('product_id', $product->id)->count());
    }

    public function test_service_resolves_from_the_container(): void
    {
        $this->assertInstanceOf(ProductService::class, app(ProductService::class));
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'products.index'],
            ['get', 'products.create'],
            ['get', 'products.show'],
            ['get', 'products.edit'],
            ['post', 'products.store'],
            ['put', 'products.update'],
            ['delete', 'products.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $product = $this->product();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['products.show', 'products.edit', 'products.update', 'products.destroy'], true) ? $product->id : []))
            ->assertForbidden();
    }
}
