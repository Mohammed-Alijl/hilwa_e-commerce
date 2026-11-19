<?php

namespace App\Services;

use Illuminate\Auth\Events\Lockout;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class AuthService
{
    private const MAX_ATTEMPTS = 5;

    public function authenticate(string $guard, array $credentials): Authenticatable
    {
        try {
            $this->ensureNotRateLimited($credentials, $guard);

            $user = $this->attempt($guard, $credentials);

            if ($user === null) {
                RateLimiter::hit($this->throttleKey($credentials));

                throw ValidationException::withMessages(['email' => trans('auth.failed')]);
            }

            RateLimiter::clear($this->throttleKey($credentials));

            return $user;
        } catch (Throwable $e) {
            Log::error('Login authentication failed', [
                'guard' => $guard,
                'email' => $credentials['email'] ?? null,
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    public function attempt(string $guard, array $credentials): ?Authenticatable
    {
        try {
            $matched = Auth::guard($guard)->attempt([
                'email' => $credentials['email'],
                'password' => $credentials['password'],
            ], (bool) ($credentials['remember'] ?? false));

            return $matched ? Auth::guard($guard)->user() : null;
        } catch (Throwable $e) {
            Log::error('Login attempt failed', [
                'guard' => $guard,
                'email' => $credentials['email'] ?? null,
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    public function ensureNotRateLimited(array $credentials, string $guard): void
    {
        try {
            $key = $this->throttleKey($credentials);

            if (! RateLimiter::tooManyAttempts($key, self::MAX_ATTEMPTS)) {
                return;
            }

            // Lockout requires an HTTP request; services receive only scalars.
            event(new Lockout(Request::create('/', 'POST', [], [], [], [
                'REMOTE_ADDR' => $credentials['ip'] ?? '127.0.0.1',
            ])));

            $seconds = RateLimiter::availableIn($key);

            throw ValidationException::withMessages([
                'email' => trans('auth.throttle', [
                    'seconds' => $seconds,
                    'minutes' => ceil($seconds / 60),
                ]),
            ]);
        } catch (Throwable $e) {
            Log::error('Login rate limit check failed', [
                'guard' => $guard,
                'email' => $credentials['email'] ?? null,
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    private function throttleKey(array $credentials): string
    {
        return Str::transliterate(
            Str::lower((string) ($credentials['email'] ?? '')).'|'.($credentials['ip'] ?? '127.0.0.1')
        );
    }
}
