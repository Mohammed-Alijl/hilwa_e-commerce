<?php

namespace Tests\Feature\Dashboard;

use App\Models\City;
use App\Models\State;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class CityTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    public function test_index_shows_cities_with_states(): void
    {
        $admin = $this->actingAsAdmin(['view_city']);

        $this->actingAs($admin, 'admin')
            ->get(route('cities.index'))
            ->assertOk()
            ->assertViewIs('dashboard.cities.index')
            ->assertViewHas('cities')
            ->assertViewHas('states');
    }

    public function test_store_creates_city(): void
    {
        $admin = $this->actingAsAdmin(['add_city']);
        $state = State::firstOrFail();

        $this->actingAs($admin, 'admin')
            ->post(route('cities.store'), ['name' => 'Test City', 'state_id' => $state->id])
            ->assertRedirect()
            ->assertSessionHas('add-success');

        $this->assertDatabaseHas('cities', ['name' => 'Test City', 'state_id' => $state->id]);
    }

    public function test_update_renames_city_by_body_id(): void
    {
        $admin = $this->actingAsAdmin(['edit_city']);
        $city = City::factory()->create();
        $state = State::firstOrFail();

        $this->actingAs($admin, 'admin')
            ->put(route('cities.update', ['city' => $city->id]), [
                'id' => $city->id,
                'name' => 'Renamed City',
                'state_id' => $state->id,
            ])
            ->assertRedirect()
            ->assertSessionHas('edit-success');

        $this->assertDatabaseHas('cities', ['id' => $city->id, 'name' => 'Renamed City']);
    }

    public function test_get_city_zones_returns_active_zones_map(): void
    {
        $admin = $this->actingAsAdmin(['view_city']);
        $city = City::factory()->create();
        $active = Zone::create(['name' => 'Active Zone', 'status' => 1, 'city_id' => $city->id, 'store_id' => \App\Models\Store::factory()->create()->id]);
        $inactive = Zone::create(['name' => 'Inactive Zone', 'status' => 0, 'city_id' => $city->id, 'store_id' => \App\Models\Store::factory()->create()->id]);

        $this->actingAs($admin, 'admin')
            ->get("admin/city-zones/{$city->id}")
            ->assertOk()
            ->assertJson([$active->id => 'Active Zone']);
    }
}
