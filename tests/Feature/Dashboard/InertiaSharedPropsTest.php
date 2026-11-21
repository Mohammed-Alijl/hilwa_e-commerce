<?php

namespace Tests\Feature\Dashboard;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class InertiaSharedPropsTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    public function test_shared_props_are_whitelisted_and_resolved_from_the_admin_guard(): void
    {
        $admin = $this->actingAsAdmin(['view_dashboard']);
        $roleName = $admin->roles()->first()->name;

        $this->actingAs($admin, 'admin')
            ->get(route('dashboard.preview'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Preview')
                ->where('auth.admin.id', $admin->id)
                ->where('auth.admin.first_name', $admin->first_name)
                ->where('auth.admin.last_name', $admin->last_name)
                ->where('auth.admin.email', $admin->email)
                ->where('auth.admin.image', asset('img/admins/'.$admin->image))
                ->where('auth.admin.role', $roleName)
                ->missing('auth.admin.password')
                ->missing('auth.admin.remember_token')
                ->has('auth.permissions', 1)
                ->where('auth.permissions.0', 'view_dashboard')
                ->where('locale', 'en')
                ->where('locales.en', fn ($url) => is_string($url) && str_starts_with($url, 'http'))
                ->where('locales.ar', fn ($url) => is_string($url) && str_starts_with($url, 'http'))
                ->has('flash')
                ->where('appName', config('app.name'))
                ->where('currency', 'SAR')
                ->where('timezone', 'Asia/Riyadh')
                ->etc()
            );
    }
}
