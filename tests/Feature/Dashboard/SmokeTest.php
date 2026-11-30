<?php

namespace Tests\Feature\Dashboard;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class SmokeTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    public function test_admin_with_view_unit_permission_sees_units_index(): void
    {
        $admin = $this->actingAsAdmin(['view_unit']);

        $this->actingAs($admin, 'admin')
            ->get(route('units.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Units/Index')
                ->has('units'));
    }

    public function test_admin_without_view_unit_permission_is_forbidden(): void
    {
        $admin = $this->actingAsAdmin([]);

        $this->actingAs($admin, 'admin')
            ->get(route('units.index'))
            ->assertForbidden();
    }

    public function test_guest_is_redirected_to_admin_login(): void
    {
        $this->get(route('units.index'))->assertRedirect();
    }
}
