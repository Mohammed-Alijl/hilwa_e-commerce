<?php

namespace Tests\Feature\Dashboard;

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class InertiaLegacyNavigationTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withHeaders([
            'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(Request::create('/')) ?? '',
        ]);
    }

    public function test_inertia_navigation_stays_inside_the_inertia_app(): void
    {
        $this->actingAs($this->actingAsAdmin(['view_customer']), 'admin');
        $url = route('customers.index', ['page' => 2]);

        $this->get($url, ['X-Inertia' => 'true'])
            ->assertOk()
            ->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'Dashboard/Customers/Index');
    }

    public function test_ordinary_visits_render_the_inertia_root(): void
    {
        $this->actingAs($this->actingAsAdmin(['view_customer']), 'admin');

        $this->get(route('customers.index'))
            ->assertOk()
            ->assertViewIs('dashboard-react')
            ->assertHeaderMissing('X-Inertia-Location');
    }

    public function test_react_visits_still_receive_the_inertia_page(): void
    {
        $this->actingAs($this->actingAsAdmin(['view_dashboard']), 'admin');

        $this->get(route('dashboard.preview'), ['X-Inertia' => 'true'])
            ->assertOk()
            ->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'Dashboard/Preview')
            ->assertJsonPath('props.auth.permissions', ['view_dashboard']);
    }

    public function test_navigation_keeps_the_permission_and_guard_gates(): void
    {
        $this->get(route('customers.index'), ['X-Inertia' => 'true'])->assertRedirect();

        $this->actingAs($this->actingAsAdmin(['view_dashboard']), 'admin');
        $this->get(route('customers.index'), ['X-Inertia' => 'true'])
            ->assertForbidden()
            ->assertHeaderMissing('X-Inertia-Location');
    }
}
