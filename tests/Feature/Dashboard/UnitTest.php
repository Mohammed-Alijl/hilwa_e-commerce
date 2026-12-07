<?php

namespace Tests\Feature\Dashboard;

use App\Models\Language;
use App\Models\Product;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class UnitTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    public function test_index_shows_units_with_languages(): void
    {
        $admin = $this->actingAsAdmin(['view_unit']);
        Unit::create(['name' => 'Kilogram']);

        $this->actingAs($admin, 'admin')
            ->get(route('units.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Units/Index')
                ->has('units.data', 1)
                ->where('units.data.0.name', 'Kilogram')
                ->where('filters.search', '')
                ->where('filters.per_page', 15)
                ->where('filters.page', 1));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('units.index'))->assertForbidden();
    }

    public function test_store_creates_unit_with_english_translation(): void
    {
        $admin = $this->actingAsAdmin(['add_unit']);

        $this->actingAs($admin, 'admin')
            ->post(route('units.store'), ['name' => 'Kilogram'])
            ->assertRedirect()
            ->assertSessionHas('add-success');

        $unit = Unit::first();
        $this->assertNotNull($unit);
        $this->assertSame('Kilogram', $unit->getTranslation('name', 'en'));
    }

    public function test_create_shows_form_with_languages(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_unit']), 'admin')->get(route('units.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Units/Create')
                ->has('languages'));
    }

    public function test_edit_shows_unit_and_languages(): void
    {
        $unit = Unit::create(['name' => 'Kilogram']);
        $this->actingAs($this->actingAsAdmin(['edit_unit']), 'admin')->get(route('units.edit', $unit->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Units/Edit')
                ->has('languages')
                ->where('unit.id', $unit->id));
    }

    public function test_show_shows_unit_translations(): void
    {
        $unit = Unit::create(['name' => 'Kilogram']);
        $this->actingAs($this->actingAsAdmin(['view_unit']), 'admin')->get(route('units.show', $unit->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Units/Show')
                ->where('unit.id', $unit->id)
                ->where('unit.name', 'Kilogram'));
    }

    public function test_update_sets_translation_for_requested_language(): void
    {
        $admin = $this->actingAsAdmin(['edit_unit']);
        $unit = Unit::create(['name' => ['en' => 'Kilogram']]);
        $arabic = Language::where('code', 'ar')->firstOrFail();

        $this->actingAs($admin, 'admin')
            ->put(route('units.update', ['unit' => $unit->id]), [
                'id' => $unit->id,
                'language_id' => $arabic->id,
                'name' => '\u0643\u064a\u0644\u0648\u062c\u0631\u0627\u0645',
            ])
            ->assertRedirect()
            ->assertSessionHas('edit-success');

        $unit->refresh();
        $this->assertSame('Kilogram', $unit->getTranslation('name', 'en'));
    }

    public function test_destroy_deletes_unused_unit(): void
    {
        $admin = $this->actingAsAdmin(['delete_unit']);
        $unit = Unit::create(['name' => 'Kilogram']);

        $this->actingAs($admin, 'admin')
            ->delete(route('units.destroy', ['unit' => $unit->id]))
            ->assertRedirect()
            ->assertSessionHas('delete-success');

        $this->assertModelMissing($unit);
    }

    public function test_destroy_rejects_unit_in_use_by_products(): void
    {
        $admin = $this->actingAsAdmin(['delete_unit']);
        $unit = Unit::create(['name' => 'Kilogram']);
        Product::create([
            'name' => 'Test product',
            'description_en' => 'desc en',
            'description_ar' => 'desc ar',
            'sku' => 'SKU-1',
            'unit_id' => $unit->id,
            'category_id' => \App\Models\Category::factory()->create()->id,
        ]);

        $this->actingAs($admin, 'admin')
            ->delete(route('units.destroy', ['unit' => $unit->id]))
            ->assertRedirect()
            ->assertSessionHas('delete-failed');

        $this->assertModelExists($unit);
    }

    public function test_get_unit_languages_returns_translation_json(): void
    {
        $admin = $this->actingAsAdmin(['view_unit']);
        $unit = Unit::create(['name' => 'Kilogram']);
        $unit->setTranslation('name', 'ar', '\u062a\u062a\u0628\u0642');
        $unit->save();
        $arabic = Language::where('code', 'ar')->firstOrFail();

        $this->actingAs($admin, 'admin')
            ->get(route('unit-languages', ['langId' => $arabic->id, 'unitId' => $unit->id]))
            ->assertOk()
            ->assertJson(['unit_name' => '\u062a\u062a\u0628\u0642']);
    }

    public function test_get_unit_languages_falls_back_to_default_locale(): void
    {
        $admin = $this->actingAsAdmin(['view_unit']);
        $unit = Unit::create(['name' => 'Kilogram']);
        $arabic = Language::where('code', 'ar')->firstOrFail();

        $this->actingAs($admin, 'admin')
            ->get(route('unit-languages', ['langId' => $arabic->id, 'unitId' => $unit->id]))
            ->assertOk()
            ->assertJson(['unit_name' => 'Kilogram']);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'units.index'],
            ['get', 'units.create'],
            ['get', 'units.show'],
            ['get', 'units.edit'],
            ['post', 'units.store'],
            ['put', 'units.update'],
            ['delete', 'units.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $unit = Unit::create(['name' => 'Kilogram']);
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['units.show', 'units.edit', 'units.update', 'units.destroy'], true) ? $unit->id : []))
            ->assertForbidden();
    }
}
