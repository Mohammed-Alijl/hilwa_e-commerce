<?php

namespace Tests\Feature\Dashboard;

use App\Models\Admin;
use App\Models\User;
use App\Providers\RouteServiceProvider;
use App\Services\AuthService;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class AdminLoginTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): Admin
    {
        return Admin::factory()->create([
            'email' => 'login-admin@example.test',
            'password' => Hash::make('secret-password'),
        ]);
    }

    private function credentials(array $overrides = []): array
    {
        return array_merge([
            'email' => 'login-admin@example.test',
            'password' => 'secret-password',
        ], $overrides);
    }

    private function throttleKey(string $email = 'login-admin@example.test'): string
    {
        return Str::transliterate(Str::lower($email).'|127.0.0.1');
    }

    public function test_admin_login_succeeds_regenerates_session_and_redirects_to_admin_home(): void
    {
        $admin = $this->admin();
        $sessionId = $this->app['session']->getId();

        $response = $this->post(route('admin.login.store'), $this->credentials());

        $response->assertRedirect(RouteServiceProvider::ADMIN);
        $this->assertAuthenticatedAs($admin, 'admin');
        $this->assertNotSame($sessionId, $this->app['session']->getId());
    }

    public function test_failed_admin_login_keeps_guest_hits_rate_limiter_and_keeps_error_bag(): void
    {
        $this->admin();

        $this->from(route('admin.login'))
            ->post(route('admin.login.store'), $this->credentials(['password' => 'wrong-password']))
            ->assertRedirect(route('admin.login'))
            ->assertSessionHasErrors('email');

        $this->assertGuest('admin');
        $this->assertSame(1, RateLimiter::attempts($this->throttleKey()));
    }

    public function test_sixth_failed_admin_login_fires_lockout_with_request_ip_and_throttles(): void
    {
        $this->admin();
        Event::fake([Lockout::class]);

        for ($attempt = 0; $attempt < 6; $attempt++) {
            $this->from(route('admin.login'))
                ->post(route('admin.login.store'), $this->credentials(['password' => 'wrong-password']));
        }

        Event::assertDispatchedTimes(Lockout::class, 1);
        Event::assertDispatched(Lockout::class, fn (Lockout $event) => $event->request->ip() === '127.0.0.1');
        $this->assertSame(5, RateLimiter::attempts($this->throttleKey()));
    }

    public function test_successful_login_clears_the_rate_limit_bucket(): void
    {
        $this->admin();
        RateLimiter::hit($this->throttleKey(), 60);
        RateLimiter::hit($this->throttleKey(), 60);

        $this->post(route('admin.login.store'), $this->credentials())
            ->assertRedirect(RouteServiceProvider::ADMIN);

        $this->assertSame(0, RateLimiter::attempts($this->throttleKey()));
    }

    public function test_web_login_uses_the_same_service_and_redirects_home(): void
    {
        DB::table('users')->insert([
            'name' => 'Web Login User',
            'email' => 'web-login@example.test',
            'password' => Hash::make('secret-password'),
            'mobile_number' => '11112223',
            'type' => 'customer',
        ]);
        $user = User::where('email', 'web-login@example.test')->firstOrFail();

        $this->post(route('login'), [
            'email' => 'web-login@example.test',
            'password' => 'secret-password',
        ])->assertRedirect(RouteServiceProvider::HOME);

        $this->assertAuthenticatedAs($user, 'web');
    }

    public function test_auth_service_attempt_returns_the_authenticatable_or_null(): void
    {
        $admin = $this->admin();
        $service = app(AuthService::class);

        $this->assertTrue($service->attempt('admin', $this->credentials())->is($admin));
        $this->assertNull($service->attempt('admin', $this->credentials(['password' => 'wrong-password'])));
    }

    public function test_auth_service_ensure_not_rate_limited_throws_a_translated_validation_error(): void
    {
        for ($hit = 0; $hit < 5; $hit++) {
            RateLimiter::hit($this->throttleKey(), 60);
        }

        try {
            app(AuthService::class)->ensureNotRateLimited($this->credentials(), 'admin');
            $this->fail('Expected a throttling validation exception.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('email', $e->errors());
            // Compare with the translated message, ignoring the countdown number.
            $normalize = fn (string $message): string => preg_replace('/\d+/', '#', $message);
            $this->assertSame(
                $normalize(trans('auth.throttle', ['seconds' => 1, 'minutes' => 1])),
                $normalize($e->errors()['email'][0]),
            );
        }
    }
}
