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
use Mockery;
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

        $this->actingAs($this->actingAsAdmin(), 'admin')->get(route('products.index'))
            ->assertOk()->assertViewHas('products', fn ($rows) => $rows->contains($product));
    }

    public function test_create_shows_all_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(), 'admin')->get(route('products.create'))
            ->assertOk()->assertViewHas('categories')->assertViewHas('units')
            ->assertViewHas('products')->assertViewHas('states')->assertViewHas('cities')
            ->assertViewHas('attributes');
    }

    public function test_store_creates_translations_and_maps_spacial_price_typo(): void
    {
        $this->actingAs($this->actingAsAdmin(), 'admin')->post(route('products.store'),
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
        $this->actingAs($this->actingAsAdmin(), 'admin')->post(route('products.store'),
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

        $this->actingAs($this->actingAsAdmin(), 'admin')->post(route('products.store'),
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
        $admin = $this->actingAs($this->actingAsAdmin(), 'admin');

        $admin->get(route('products.show', $product->id))->assertOk()->assertViewHas('isComplex', true);
        $admin->get(route('products.edit', $product->id))->assertOk()->assertViewHas('isComplex', true)
            ->assertViewHas('categories')->assertViewHas('attributes');
    }

    public function test_update_changes_translations_and_fields(): void
    {
        $product = $this->product();

        $this->actingAs($this->actingAsAdmin(), 'admin')->put(route('products.update', $product->id),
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

        $this->actingAs($this->actingAsAdmin(), 'admin')->put(route('products.update', $product->id),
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

        $this->actingAs($this->actingAsAdmin(), 'admin')->post(route('products.store'),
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

        $this->actingAs($this->actingAsAdmin(), 'admin')->delete(route('products.destroy', $product->id))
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
}
