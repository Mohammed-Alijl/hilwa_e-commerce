<?php

namespace Tests\Feature\Dashboard;

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class InertiaErrorTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeaders(['X-Inertia-Version' => app(HandleInertiaRequests::class)->version(Request::create('/')) ?? '']);
    }

    public function test_permission_denial_returns_a_safe_inertia_page_with_the_same_status(): void
    {
        $this->actingAs($this->actingAsAdmin(['view_dashboard']), 'admin');

        $this->get(route('customers.index'), ['X-Inertia' => 'true'])
            ->assertForbidden()
            ->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'Errors/403')
            ->assertJsonPath('props.auth.permissions', ['view_dashboard']);
    }

    public function test_missing_admin_routes_return_an_inertia_404_even_before_web_middleware(): void
    {
        $this->get('/admin/does-not-exist', ['X-Inertia' => 'true'])
            ->assertNotFound()
            ->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'Errors/404')
            ->assertJsonPath('props.auth.admin', null)
            ->assertJsonPath('props.flash.success', null);
    }

    public function test_server_errors_do_not_expose_exception_details(): void
    {
        Route::get('/admin/test-error', fn () => throw new \RuntimeException('private exception detail'))
            ->middleware(['web', 'auth:admin']);
        $this->actingAs($this->actingAsAdmin(['view_dashboard']), 'admin');

        $this->get('/admin/test-error', ['X-Inertia' => 'true'])
            ->assertStatus(500)
            ->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'Errors/500')
            ->assertDontSee('private exception detail')
            ->assertJsonMissingPath('props.auth.admin.password');
    }

    public function test_ordinary_blade_and_non_admin_error_responses_are_unchanged(): void
    {
        $this->get('/admin/does-not-exist')->assertNotFound()->assertHeaderMissing('X-Inertia');
        $this->get('/does-not-exist', ['X-Inertia' => 'true'])->assertNotFound()->assertHeaderMissing('X-Inertia');
    }
}
