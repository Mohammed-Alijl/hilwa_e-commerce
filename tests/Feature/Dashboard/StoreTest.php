<?php

namespace Tests\Feature\Dashboard;

use App\Models\City;
use App\Models\Language;
use App\Models\Store;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class StoreTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function storeData(): array
    {
        return [
            'name' => 'Central Store', 'email' => 'central@example.test', 'mobile_number' => '12345678',
            'open_time' => '08:00', 'close_time' => '22:00', 'city_id' => City::firstOrFail()->id,
            'latitude' => 25.28, 'longitude' => 51.52, 'zip_code' => '12345', 'status' => 1,
        ];
    }

    public function test_index_lists_stores_and_requires_permission(): void
    {
        $store = Store::create($this->storeData());
        $this->actingAs($this->actingAsAdmin(['view_store']), 'admin')->get(route('stores.index'))
            ->assertOk()->assertViewHas('stores', fn ($rows) => $rows->contains($store));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('stores.index'))->assertForbidden();
    }

    public function test_create_shows_state_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_store']), 'admin')->get(route('stores.create'))
            ->assertOk()->assertViewIs('dashboard.stores.create')->assertViewHas('states');
    }

    public function test_store_creates_english_name_and_location(): void
    {
        $data = $this->storeData();
        $this->actingAs($this->actingAsAdmin(['add_store']), 'admin')->post(route('stores.store'), $data)
            ->assertRedirect(route('stores.index'))->assertSessionHas('add-success');

        $store = Store::firstOrFail();
        $this->assertSame('Central Store', $store->getTranslation('name', 'en'));
        $this->assertDatabaseHas('stores', ['id' => $store->id, 'city_id' => $data['city_id'], 'zip_code' => 12345, 'mobile_number' => '12345678']);
    }

    public function test_edit_shows_languages_and_states(): void
    {
        $store = Store::create($this->storeData());
        $this->actingAs($this->actingAsAdmin(['edit_store']), 'admin')->get(route('stores.edit', $store->id))
            ->assertOk()->assertViewHas('languages')->assertViewHas('states')
            ->assertViewHas('store', fn ($row) => $row->id === $store->id);
    }

    public function test_update_preserves_english_and_adds_arabic_name(): void
    {
        $store = Store::create($this->storeData());
        $data = array_replace($this->storeData(), [
            'language_id' => Language::where('code', 'ar')->firstOrFail()->id,
            'name' => 'المتجر المركزي', 'status' => 0, 'latitude' => 25.3,
        ]);
        $this->actingAs($this->actingAsAdmin(['edit_store']), 'admin')->put(route('stores.update', $store->id), $data)
            ->assertRedirect(route('stores.index'))->assertSessionHas('edit-success');

        $store->refresh();
        $this->assertSame('Central Store', $store->getTranslation('name', 'en'));
        $this->assertSame('المتجر المركزي', $store->getTranslation('name', 'ar'));
        $this->assertDatabaseHas('stores', ['id' => $store->id, 'status' => 0, 'latitude' => 25.3]);
    }

    public function test_destroy_deletes_unused_store(): void
    {
        $store = Store::create($this->storeData());
        $this->actingAs($this->actingAsAdmin(['delete_store']), 'admin')->delete(route('stores.destroy', $store->id))
            ->assertRedirect(route('stores.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($store);
    }

    public function test_destroy_preserves_store_with_zones(): void
    {
        $store = Store::create($this->storeData());
        Zone::create(['name' => 'Central', 'city_id' => $store->city_id, 'store_id' => $store->id, 'status' => 1, 'postal_codes' => ['12345']]);
        $this->actingAs($this->actingAsAdmin(['delete_store']), 'admin')->delete(route('stores.destroy', $store->id))
            ->assertRedirect(route('stores.index'))->assertSessionHas('delete-failed');

        $this->assertModelExists($store);
    }

    public function test_ajax_returns_store_name_translation(): void
    {
        $store = Store::create(array_replace($this->storeData(), ['name' => ['en' => 'Central Store', 'ar' => 'المتجر المركزي']]));
        $arabic = Language::where('code', 'ar')->firstOrFail();
        $this->actingAs($this->actingAsAdmin([]), 'admin')->get("admin/store-languages/{$arabic->id}/{$store->id}")
            ->assertOk()->assertExactJson(['store_name' => 'المتجر المركزي']);
    }

    public function test_update_requires_language_before_writing(): void
    {
        $store = Store::create($this->storeData());
        $this->actingAs($this->actingAsAdmin(['edit_store']), 'admin')->putJson(route('stores.update', $store->id), $this->storeData())
            ->assertUnprocessable()->assertJsonValidationErrors('language_id');

        $this->assertSame('Central Store', $store->refresh()->getTranslation('name', 'en'));
    }
}
