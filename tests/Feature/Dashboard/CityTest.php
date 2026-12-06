<?php

namespace Tests\Feature\Dashboard;

use App\Models\City;
use App\Models\State;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class CityTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function city(array $overrides = []): City
    {
        $state = State::factory()->create();

        $city = new City();
        $city->forceFill(array_merge([
            'name' => 'Existing City',
            'state_id' => $state->id,
        ], $overrides))->save();

        return $city;
    }

    private function cityPayload(State $state): array
    {
        return [
            'name' => 'New City',
            'state_id' => $state->id,
        ];
    }

    public function test_index_lists_cities_and_requires_permission(): void
    {
        City::query()->delete();
        $city = $this->city();

        $response = $this->actingAs($this->actingAsAdmin(['view_city']), 'admin')->get(route('cities.index'))
            ->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard/Cities/Index')
            ->has('cities.data')
            ->where('filters.search', '')
            ->where('filters.per_page', 15)
            ->where('filters.page', 1));
        $ids = collect($response->original->getData()['page']['props']['cities']['data'])->pluck('id')->all();
        $this->assertContains($city->id, $ids);

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('cities.index'))->assertForbidden();
    }

    public function test_create_shows_state_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_city']), 'admin')->get(route('cities.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Cities/Create')
                ->has('states'));
    }

    public function test_store_creates_city_and_returns_success(): void
    {
        $state = State::factory()->create();

        $this->actingAs($this->actingAsAdmin(['add_city']), 'admin')->post(route('cities.store'), $this->cityPayload($state))
            ->assertRedirect(route('cities.index'))->assertSessionHas('add-success');

        $city = City::where('name', 'New City')->firstOrFail();
        $this->assertSame('New City', $city->name);
        $this->assertSame($state->id, $city->state_id);
    }

    public function test_show_and_edit_display_city_and_state(): void
    {
        $city = $this->city();
        $admin = $this->actingAs($this->actingAsAdmin(['view_city', 'edit_city']), 'admin');

        $admin->get(route('cities.show', $city->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Cities/Show')
                ->where('city.id', $city->id));
        $admin->get(route('cities.edit', $city->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Cities/Edit')
                ->has('states')
                ->where('city.id', $city->id));
    }

    public function test_update_changes_city_fields(): void
    {
        $city = $this->city();
        $state = State::factory()->create();

        $this->actingAs($this->actingAsAdmin(['edit_city']), 'admin')->put(route('cities.update', $city->id), [
            'name' => 'Updated City',
            'state_id' => $state->id,
        ])->assertRedirect(route('cities.index'))->assertSessionHas('edit-success');

        $city->refresh();
        $this->assertSame('Updated City', $city->name);
        $this->assertSame($state->id, $city->state_id);
    }

    public function test_destroy_removes_city(): void
    {
        $city = $this->city();

        $this->actingAs($this->actingAsAdmin(['delete_city']), 'admin')->delete(route('cities.destroy', $city->id))
            ->assertRedirect(route('cities.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($city);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'cities.index'],
            ['get', 'cities.create'],
            ['get', 'cities.show'],
            ['get', 'cities.edit'],
            ['post', 'cities.store'],
            ['put', 'cities.update'],
            ['delete', 'cities.destroy'],
        ];
    }

    /** @dataProvider protectedEndpoints */
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $city = $this->city();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['cities.show', 'cities.edit', 'cities.update', 'cities.destroy'], true) ? $city->id : []))
            ->assertForbidden();
    }
}
