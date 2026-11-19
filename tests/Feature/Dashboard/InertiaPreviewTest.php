<?php

namespace Tests\Feature\Dashboard;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class InertiaPreviewTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    public function test_preview_renders_the_inertia_page(): void
    {
        $admin = $this->actingAsAdmin(['view_dashboard']);

        $this->actingAs($admin, 'admin')
            ->get(route('dashboard.preview'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Preview')
                ->where('message', 'Inertia is wired up.')
            );
    }

    public function test_preview_is_behind_the_admin_guard(): void
    {
        $this->get(route('dashboard.preview'))->assertRedirect();
    }
}
