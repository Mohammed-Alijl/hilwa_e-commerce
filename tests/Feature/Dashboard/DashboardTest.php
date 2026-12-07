<?php

namespace Tests\Feature\Dashboard;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    public function test_dashboard_defaults_to_the_last_30_days_and_returns_the_inertia_contract(): void
    {
        $this->actingAs($this->actingAsAdmin(['view_dashboard']), 'admin');

        $this->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Index')
                ->where('filters.range', '30d')
                ->has('kpis')
                ->has('revenueSeries')
                ->has('statusCounts')
                ->has('latestOrders')
                ->has('alerts')
                ->has('lowStock')
                ->has('topSelling')
                ->has('driverSnapshot')
                ->has('cashOnHand')
                ->has('lastUpdatedAt'));
    }

    public function test_dashboard_denies_admins_without_view_dashboard_permission(): void
    {
        $this->actingAs($this->actingAsAdmin(['view_order']), 'admin');

        $this->get(route('dashboard'))->assertForbidden();
    }
}
