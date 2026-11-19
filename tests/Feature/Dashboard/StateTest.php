<?php

namespace Tests\Feature\Dashboard;

use App\Models\City;
use App\Models\State;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class StateTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    public function test_get_state_cities_returns_id_name_map(): void
    {
        $admin = $this->actingAsAdmin(['view_dashboard']);
        $state = State::firstOrFail();
        $city = City::factory()->create(['state_id' => $state->id]);
        City::factory()->create(['state_id' => $state->id]);

        $response = $this->actingAs($admin, 'admin')
            ->get("admin/state-cities/{$state->id}")
            ->assertOk();

        $decoded = json_decode($response->getContent(), true);
        $this->assertGreaterThanOrEqual(2, count($decoded));
        $this->assertArrayHasKey((string) $city->id, $decoded);
        $this->assertSame($city->name, $decoded[(string) $city->id]);
    }

    public function test_get_state_cities_for_unknown_state_returns_404(): void
    {
        $admin = $this->actingAsAdmin(['view_dashboard']);

        $this->actingAs($admin, 'admin')
            ->get('admin/state-cities/999999')
            ->assertNotFound();
    }
}
