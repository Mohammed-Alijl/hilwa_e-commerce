<?php

namespace Tests\Feature\Dashboard;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Mcamara\LaravelLocalization\LaravelLocalization;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class InertiaLocaleTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    /** @dataProvider locales */
    public function test_locale_links_preserve_the_page_and_root_direction(string $locale, string $path, string $direction): void
    {
        // Localized route prefixes are registered at boot, before a test request exists.
        $this->tearDown();
        if ($locale === 'en') {
            putenv(LaravelLocalization::ENV_ROUTE_KEY.'=en');
        }
        $this->setUp();

        $this->actingAs($this->actingAsAdmin(['view_dashboard']), 'admin')
            ->get($path.'?qa=locale')
            ->assertOk()
            ->assertSee('<html lang="'.$locale.'" dir="'.$direction.'">', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Preview')
                ->where('locale', $locale)
                ->where('locales.en', url('/en/admin/preview?qa=locale'))
                ->where('locales.ar', url('/ar/admin/preview?qa=locale'))
            );
    }

    protected function tearDown(): void
    {
        putenv(LaravelLocalization::ENV_ROUTE_KEY);
        parent::tearDown();
    }

    public static function locales(): array
    {
        return [
            'English' => ['en', '/en/admin/preview', 'ltr'],
            'Arabic' => ['ar', '/admin/preview', 'rtl'],
        ];
    }
}
