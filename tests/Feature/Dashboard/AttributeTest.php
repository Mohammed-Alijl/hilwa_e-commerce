<?php

namespace Tests\Feature\Dashboard;

use App\Models\Attribute;
use App\Models\AttributeValue;
use App\Models\Category;
use App\Models\Language;
use App\Models\Product;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class AttributeTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function attribute(array $data = []): Attribute
    {
        return Attribute::create(array_replace([
            'name' => ['en' => 'Size'], 'display_order' => 1, 'frontend_type' => 'menu', 'status' => 1,
        ], $data));
    }

    private function updateData(string $type = 'menu'): array
    {
        return [
            'name' => '\u0627\u0644\u062d\u062c\u0645', 'language_id' => Language::where('code', 'ar')->firstOrFail()->id,
            'display_order' => 2, 'frontend_type' => $type, 'status' => 0,
        ];
    }

    public function test_index_lists_attributes_and_requires_permission(): void
    {
        $attribute = $this->attribute();
        $value = AttributeValue::create(['attribute_id' => $attribute->id, 'name' => 'Large', 'frontend_type_value' => 'Large']);
        $this->actingAs($this->actingAsAdmin(['view_attribute']), 'admin')->get(route('attributes.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Attributes/Index')
                ->has('attributes.data', 1)
                ->where('attributes.data.0.id', $attribute->id)
                ->where('attributes.data.0.name', 'Size')
                ->where('attributes.data.0.name_translations.en', 'Size')
                ->where('attributes.data.0.values.0.id', $value->id)
                ->where('attributes.data.0.values.0.name', 'Large')
                ->where('filters.search', '')
                ->where('filters.per_page', 15));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('attributes.index'))->assertForbidden();
    }

    public function test_index_searches_by_name_and_paginates(): void
    {
        $this->attribute(['name' => ['en' => 'Size']]);
        $match = $this->attribute(['name' => ['en' => 'Color']]);
        $this->attribute(['name' => ['en' => 'Material']]);

        $this->actingAs($this->actingAsAdmin(['view_attribute']), 'admin')
            ->get(route('attributes.index', ['search' => 'Col', 'per_page' => 30]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Attributes/Index')
                ->has('attributes.data', 1)
                ->where('attributes.data.0.id', $match->id)
                ->where('filters.search', 'Col')
                ->where('filters.per_page', 30));

        $this->get(route('attributes.index', ['per_page' => 2, 'page' => 2]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('attributes.data', 1)
                ->where('attributes.current_page', 2)
                ->where('attributes.total', 3)
                ->where('filters.per_page', 2));
    }

    public function test_store_creates_english_attribute(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_attribute']), 'admin')
            ->post(route('attributes.store'), ['name' => 'Size', 'display_order' => 1, 'frontend_type' => 'menu', 'status' => 1])
            ->assertRedirect(route('attributes.index'))->assertSessionHas('add-success');

        $this->assertSame('Size', Attribute::firstOrFail()->getTranslation('name', 'en'));
    }

    public function test_show_lists_attribute_values(): void
    {
        $attribute = $this->attribute();
        $value = AttributeValue::create(['attribute_id' => $attribute->id, 'name' => 'Large', 'frontend_type_value' => 'Large']);
        $this->actingAs($this->actingAsAdmin(['view_attribute']), 'admin')
            ->get(route('attributes.show', $attribute->id))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Attributes/Show')
                ->where('attribute.id', $attribute->id)
                ->has('values', 1)
                ->where('values.0.id', $value->id));
    }

    public function test_create_form_returns_languages_and_a_null_attribute(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_attribute']), 'admin')
            ->get(route('attributes.create'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Attributes/Create')
                ->where('attribute', null)
                ->has('languages'));
    }

    public function test_edit_lists_languages(): void
    {
        $attribute = $this->attribute();
        $value = AttributeValue::create(['attribute_id' => $attribute->id, 'name' => 'Large', 'frontend_type_value' => 'Large']);
        $this->actingAs($this->actingAsAdmin(['edit_attribute']), 'admin')
            ->get(route('attributes.edit', $attribute->id))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Attributes/Edit')
                ->has('languages')
                ->where('attribute.id', $attribute->id)
                ->where('attribute.values.0.id', $value->id));
    }

    public function test_update_preserves_english_and_adds_arabic(): void
    {
        $attribute = $this->attribute();
        $this->actingAs($this->actingAsAdmin(['edit_attribute']), 'admin')
            ->put(route('attributes.update', $attribute->id), $this->updateData())
            ->assertRedirect(route('attributes.index'))->assertSessionHas('edit-success');

        $attribute->refresh();
        $this->assertSame('Size', $attribute->getTranslation('name', 'en'));
        $this->assertSame('\u0627\u0644\u062d\u062c\u0645', $attribute->getTranslation('name', 'ar'));
        $this->assertSame(2, $attribute->display_order);
    }

    public function test_update_keeps_incompatible_type_when_values_exist(): void
    {
        $attribute = $this->attribute(['frontend_type' => 'color']);
        AttributeValue::create(['attribute_id' => $attribute->id, 'name' => 'Red', 'frontend_type_value' => '#ff0000']);
        $this->actingAs($this->actingAsAdmin(['edit_attribute']), 'admin')
            ->put(route('attributes.update', $attribute->id), $this->updateData('image'))
            ->assertRedirect(route('attributes.index'));

        $this->assertSame('color', $attribute->refresh()->frontend_type);
    }

    public function test_update_allows_menu_to_list_with_values(): void
    {
        $attribute = $this->attribute();
        AttributeValue::create(['attribute_id' => $attribute->id, 'name' => 'Large', 'frontend_type_value' => 'Large']);
        $this->actingAs($this->actingAsAdmin(['edit_attribute']), 'admin')
            ->put(route('attributes.update', $attribute->id), $this->updateData('list'))->assertRedirect();

        $this->assertSame('list', $attribute->refresh()->frontend_type);
    }

    public function test_destroy_deletes_unused_attribute(): void
    {
        $attribute = $this->attribute();
        $this->actingAs($this->actingAsAdmin(['delete_attribute']), 'admin')
            ->delete(route('attributes.destroy', $attribute->id))
            ->assertRedirect(route('attributes.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($attribute);
    }

    public function test_destroy_preserves_attribute_used_by_product(): void
    {
        $attribute = $this->attribute();
        $product = Product::create([
            'name' => 'Shirt', 'description_en' => 'Shirt', 'description_ar' => 'Shirt', 'sku' => 'SHIRT',
            'unit_id' => Unit::create(['name' => 'Piece'])->id, 'category_id' => Category::factory()->create()->id,
        ]);
        $attribute->products()->attach($product->id);
        $this->actingAs($this->actingAsAdmin(['delete_attribute']), 'admin')
            ->delete(route('attributes.destroy', $attribute->id))
            ->assertRedirect(route('attributes.index'))->assertSessionHas('delete-failed');

        $this->assertModelExists($attribute);
    }

    public function test_ajax_preserves_values_map_and_translation_keys(): void
    {
        $attribute = $this->attribute(['name' => ['en' => 'Size', 'ar' => '\u0627\u0644\u062d\u062c\u0645']]);
        $value = AttributeValue::create(['attribute_id' => $attribute->id, 'name' => 'Large', 'frontend_type_value' => 'Large']);
        $arabic = Language::where('code', 'ar')->firstOrFail();
        $this->actingAs($this->actingAsAdmin(['view_attribute']), 'admin')
            ->get("admin/attribute-values/{$attribute->id}")->assertOk()->assertExactJson([$value->id => 'Large']);
        $this->get("admin/attribute-languages/{$arabic->id}/{$attribute->id}")
            ->assertOk()->assertExactJson(['attribute_name' => '\u0627\u0644\u062d\u062c\u0645']);
    }

    public function test_update_requires_a_valid_language_before_writing(): void
    {
        $attribute = $this->attribute();
        $data = $this->updateData();
        unset($data['language_id']);
        $this->actingAs($this->actingAsAdmin(['edit_attribute']), 'admin')
            ->putJson(route('attributes.update', $attribute->id), $data)
            ->assertUnprocessable()->assertJsonValidationErrors('language_id');

        $this->assertSame('Size', $attribute->refresh()->getTranslation('name', 'en'));
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'attributes.index'],
            ['get', 'attributes.create'],
            ['get', 'attributes.show'],
            ['get', 'attributes.edit'],
            ['post', 'attributes.store'],
            ['put', 'attributes.update'],
            ['delete', 'attributes.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $attribute = $this->attribute();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['attributes.show', 'attributes.edit', 'attributes.update', 'attributes.destroy'], true) ? $attribute->id : []))
            ->assertForbidden();
    }
}
