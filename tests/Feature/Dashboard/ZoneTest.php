<?php

namespace Tests\Feature\Dashboard;

use App\Models\City;
use App\Models\Store;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class ZoneTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function zone(array $overrides = []): Zone
    {
        $city = City::factory()->create();
        $store = Store::factory()->create(['status' => 1]);

        $zone = new Zone();
        $zone->forceFill(array_merge([
            'name' => 'Existing Zone',
            'city_id' => $city->id,
            'store_id' => $store->id,
            'status' => 1,
            'postal_codes' => ['12345'],
        ], $overrides))->save();

        return $zone;
    }

    private function zonePayload(City $city, Store $store): array
    {
        return [
            'name' => 'New Zone',
            'city_id' => $city->id,
            'store_id' => $store->id,
            'status' => true,
            'postal_codes' => '12345,67890',
        ];
    }

    public function test_index_lists_zones_and_requires_permission(): void
    {
        Zone::query()->delete();
        $zone = $this->zone();

        $this->actingAs($this->actingAsAdmin(['view_zone']), 'admin')->get(route('zones.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Zones/Index')
                ->has('zones.data')
                ->where('zones.data.0.id', $zone->id)
                ->where('zones.data.0.name', 'Existing Zone')
                ->where('filters.search', '')
                ->where('filters.per_page', 15)
                ->where('filters.page', 1));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('zones.index'))->assertForbidden();
    }

    public function test_create_shows_store_and_state_lookups(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_zone']), 'admin')->get(route('zones.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Zones/Create')
                ->has('stores'));
    }

    public function test_store_creates_zone_and_returns_success(): void
    {
        $city = City::factory()->create();
        $store = Store::factory()->create(['status' => 1]);

        $this->actingAs($this->actingAsAdmin(['add_zone']), 'admin')->post(route('zones.store'), $this->zonePayload($city, $store))
            ->assertRedirect(route('zones.index'))->assertSessionHas('add-success');

        $zone = Zone::where('name', 'New Zone')->firstOrFail();
        $this->assertSame('New Zone', $zone->name);
        $this->assertSame($city->id, $zone->city_id);
        $this->assertSame($store->id, $zone->store_id);
        $this->assertSame(1, $zone->status);
        $this->assertSame(['12345', '67890'], $zone->postal_codes);
    }

    public function test_show_and_edit_display_zone_and_relations(): void
    {
        $zone = $this->zone();
        $admin = $this->actingAs($this->actingAsAdmin(['view_zone', 'edit_zone']), 'admin');

        $admin->get(route('zones.show', $zone->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Zones/Show')
                ->where('zone.id', $zone->id));
        $admin->get(route('zones.edit', $zone->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Zones/Edit')
                ->has('stores')
                ->where('zone.id', $zone->id));
    }

    public function test_update_changes_zone_fields(): void
    {
        $zone = $this->zone();
        $city = City::factory()->create();
        $store = Store::factory()->create(['status' => 1]);

        $this->actingAs($this->actingAsAdmin(['edit_zone']), 'admin')->put(route('zones.update', $zone->id), [
            'name' => 'Updated Zone',
            'city_id' => $city->id,
            'store_id' => $store->id,
            'status' => false,
            'postal_codes' => '11111,22222',
        ])->assertRedirect(route('zones.index'))->assertSessionHas('edit-success');

        $zone->refresh();
        $this->assertSame('Updated Zone', $zone->name);
        $this->assertSame($city->id, $zone->city_id);
        $this->assertSame($store->id, $zone->store_id);
        $this->assertSame(0, $zone->status);
        $this->assertSame(['11111', '22222'], $zone->postal_codes);
    }

    public function test_destroy_removes_zone(): void
    {
        $zone = $this->zone();

        $this->actingAs($this->actingAsAdmin(['delete_zone']), 'admin')->delete(route('zones.destroy', $zone->id))
            ->assertRedirect(route('zones.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($zone);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'zones.index'],
            ['get', 'zones.create'],
            ['get', 'zones.show'],
            ['get', 'zones.edit'],
            ['post', 'zones.store'],
            ['put', 'zones.update'],
            ['delete', 'zones.destroy'],
        ];
    }

    /** @dataProvider protectedEndpoints */
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $zone = $this->zone();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['zones.show', 'zones.edit', 'zones.update', 'zones.destroy'], true) ? $zone->id : []))
            ->assertForbidden();
    }
}
