<?php

namespace Tests\Feature\Dashboard;

use App\Models\City;
use App\Models\Store;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class ZoneTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function zoneData(): array
    {
        $city = City::factory()->create();
        $store = Store::factory()->create();

        return [
            'name' => 'Central Zone',
            'city_id' => $city->id,
            'store_id' => $store->id,
            'status' => '1',
            'postal_codes' => '12345,67890',
        ];
    }

    public function test_index_shows_zones(): void
    {
        $admin = $this->actingAsAdmin(['view_zone']);
        Zone::create($this->zoneData());

        $this->actingAs($admin, 'admin')
            ->get(route('zones.index'))
            ->assertOk()
            ->assertViewIs('dashboard.zones.index')
            ->assertViewHas('zones');
    }

    public function test_create_shows_active_stores_and_states(): void
    {
        $admin = $this->actingAsAdmin(['add_zone']);

        $this->actingAs($admin, 'admin')
            ->get(route('zones.create'))
            ->assertOk()
            ->assertViewIs('dashboard.zones.create')
            ->assertViewHas('stores')
            ->assertViewHas('states');
    }

    public function test_store_creates_zone_with_parsed_postal_codes(): void
    {
        $admin = $this->actingAsAdmin(['add_zone']);

        $this->actingAs($admin, 'admin')
            ->post(route('zones.store'), $this->zoneData())
            ->assertRedirect(route('zones.index'))
            ->assertSessionHas('add-success');

        $zone = Zone::where('name', 'Central Zone')->firstOrFail();
        $this->assertSame(['12345', '67890'], $zone->postal_codes);
    }

    public function test_update_changes_zone_fields(): void
    {
        $admin = $this->actingAsAdmin(['edit_zone']);
        $zone = Zone::create($this->zoneData());
        $data = $this->zoneData();
        $data['name'] = 'Renamed Zone';

        $this->actingAs($admin, 'admin')
            ->put(route('zones.update', ['zone' => $zone->id]), $data)
            ->assertRedirect(route('zones.index'))
            ->assertSessionHas('edit-success');

        $this->assertDatabaseHas('zones', ['id' => $zone->id, 'name' => 'Renamed Zone']);
    }

    public function test_edit_shows_postal_codes_as_comma_string(): void
    {
        $admin = $this->actingAsAdmin(['edit_zone']);
        $data = $this->zoneData();
        $data['postal_codes'] = ['12345', '67890'];
        $zone = Zone::create($data);

        $this->actingAs($admin, 'admin')
            ->get(route('zones.edit', ['zone' => $zone->id]))
            ->assertOk()
            ->assertViewIs('dashboard.zones.edit')
            ->assertViewHas('postal_codes', '12345,67890');
    }

    public function test_destroy_deletes_zone(): void
    {
        $admin = $this->actingAsAdmin(['delete_zone']);
        $zone = Zone::create($this->zoneData());

        $this->actingAs($admin, 'admin')
            ->delete(route('zones.destroy', ['zone' => $zone->id]))
            ->assertRedirect()
            ->assertSessionHas('delete-success');

        $this->assertModelMissing($zone);
    }
}
