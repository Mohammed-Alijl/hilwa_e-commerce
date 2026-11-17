<?php

namespace Tests\Feature\Dashboard;

use App\Models\Language;
use App\Models\Product;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
            ->assertViewIs('dashboard.units.index')
            ->assertViewHas('units')
            ->assertViewHas('languages');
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

    public function test_update_sets_translation_for_requested_language(): void
    {
        $admin = $this->actingAsAdmin(['edit_unit']);
        $unit = Unit::create(['name' => 'Kilogram']);
        $arabic = Language::where('code', 'ar')->firstOrFail();

        $this->actingAs($admin, 'admin')
            ->put(route('units.update', ['unit' => $unit->id]), [
                'id' => $unit->id,
                'language_id' => $arabic->id,
                'name' => 'كيلوجرام',
            ])
            ->assertRedirect()
            ->assertSessionHas('edit-success');

        $unit->refresh();
        $this->assertSame('Kilogram', $unit->getTranslation('name', 'en'));
        $this->assertSame('كيلوجرام', $unit->getTranslation('name', 'ar'));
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
        $unit->setTranslation('name', 'ar', 'كيلوجرام');
        $unit->save();
        $arabic = Language::where('code', 'ar')->firstOrFail();

        $this->actingAs($admin, 'admin')
            ->get(route('unit-languages', ['langId' => $arabic->id, 'unitId' => $unit->id]))
            ->assertOk()
            ->assertJson(['unit_name' => 'كيلوجرام']);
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
}
