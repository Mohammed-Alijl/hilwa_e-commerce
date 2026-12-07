<?php

namespace Tests\Feature\Dashboard;

use App\Models\City;
use App\Models\Language;
use App\Models\Store;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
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
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Stores/Index')
                ->has('stores.data', 1)
                ->where('stores.data.0.id', $store->id)
                ->where('stores.data.0.name', 'Central Store')
                ->where('filters.search', '')
                ->where('filters.per_page', 15)
                ->where('filters.page', 1));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('stores.index'))->assertForbidden();
    }

    public function test_create_shows_language_and_state_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_store']), 'admin')->get(route('stores.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Stores/Create')
                ->has('languages', 2)
                ->where('languages.0.code', 'en')
                ->has('states'));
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
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Stores/Edit')
                ->has('states')
                ->where('store.id', $store->id));
    }

    public function test_show_shows_store_details(): void
    {
        $store = Store::create($this->storeData());
        $this->actingAs($this->actingAsAdmin(['view_store']), 'admin')->get(route('stores.show', $store->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Stores/Show')
                ->where('store.id', $store->id)
                ->where('store.name', 'Central Store'));
    }

    public function test_update_preserves_english_and_adds_arabic_name(): void
    {
        $store = Store::create(array_replace($this->storeData(), ['name' => ['en' => 'Central Store']]));
        $data = array_replace($this->storeData(), [
            'language_id' => Language::where('code', 'ar')->firstOrFail()->id,
            'name' => '\u0627\u0644\u0645\u062a\u062c\u0631\u0627\u0644\u0645\u0643\u064a', 'status' => 0, 'latitude' => 25.3,
        ]);
        $this->actingAs($this->actingAsAdmin(['edit_store']), 'admin')->put(route('stores.update', $store->id), $data)
            ->assertRedirect(route('stores.index'))->assertSessionHas('edit-success');

        $store->refresh();
        $this->assertSame('Central Store', $store->getTranslation('name', 'en'));
        $this->assertSame('\u0627\u0644\u0645\u062a\u062c\u0631\u0627\u0644\u0645\u0643\u064a', $store->getTranslation('name', 'ar'));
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
        $store = Store::create(array_replace($this->storeData(), ['name' => ['en' => 'Central Store', 'ar' => '\u0627\u0644\u0645\u062a\u062c\u0631\u0627\u0644\u0645\u0643\u064a']]));
        $arabic = Language::where('code', 'ar')->firstOrFail();
        $this->actingAs($this->actingAsAdmin([]), 'admin')->get("admin/store-languages/{$arabic->id}/{$store->id}")
            ->assertOk()->assertExactJson(['store_name' => '\u0627\u0644\u0645\u062a\u062c\u0631\u0627\u0644\u0645\u0643\u064a']);
    }

    public function test_update_requires_language_before_writing(): void
    {
        $store = Store::create(array_replace($this->storeData(), ['name' => ['en' => 'Central Store']]));
        $this->actingAs($this->actingAsAdmin(['edit_store']), 'admin')->putJson(route('stores.update', $store->id), $this->storeData())
            ->assertUnprocessable()->assertJsonValidationErrors('language_id');

        $this->assertSame('Central Store', $store->refresh()->getTranslation('name', 'en'));
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'stores.index'],
            ['get', 'stores.create'],
            ['get', 'stores.show'],
            ['get', 'stores.edit'],
            ['post', 'stores.store'],
            ['put', 'stores.update'],
            ['delete', 'stores.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $store = Store::create($this->storeData());
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['stores.show', 'stores.edit', 'stores.update', 'stores.destroy'], true) ? $store->id : []))
            ->assertForbidden();
    }
}
