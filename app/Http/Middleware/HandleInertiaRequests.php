<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;
use Mcamara\LaravelLocalization\Facades\LaravelLocalization;
use Symfony\Component\HttpFoundation\Response;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'dashboard-react';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        // Dev assets come from Vite; hashing the build manifest would 409-reload
        // every open tab whenever a production build runs.
        return app()->environment('local') && file_exists(public_path('hot'))
            ? null
            : parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $admin = $request->user('admin');

        return array_merge(parent::share($request), [
            'auth' => [
                'admin' => $admin ? fn () => [
                    'id' => $admin->id,
                    'first_name' => $admin->first_name,
                    'last_name' => $admin->last_name,
                    'email' => $admin->email,
                    'image' => $admin->image ? asset('img/admins/'.$admin->image) : null,
                    'role' => $admin->roles->pluck('name')->first(),
                ] : null,
                'permissions' => $admin ? fn () => $admin->getAllPermissions()->pluck('name') : [],
            ],
            'locale' => app()->getLocale(),
            'locales' => fn () => collect(LaravelLocalization::getSupportedLocales())
                ->map(fn (array $properties, string $code) => LaravelLocalization::getLocalizedURL($code, $request->fullUrl(), [], true))
                ->all(),
            'flash' => [
                'success' => fn () => $request->hasSession() ? ($request->session()->get('add-success')
                    ?? $request->session()->get('edit-success')
                    ?? $request->session()->get('delete-success')) : null,
                'error' => fn () => $request->hasSession() ? ($request->session()->get('error')
                    ?? $request->session()->get('delete-failed')) : null,
            ],
            'appName' => config('app.name'),
            'currency' => 'SAR',
            'timezone' => 'Asia/Riyadh',
        ]);
    }

    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = parent::handle($request, $next);

        // Unmigrated dashboard routes need a full visit, not Inertia's HTML error modal.
        if ($request->isMethod('GET')
            && $request->header('X-Inertia')
            && $request->is('admin', 'admin/*', '*/admin', '*/admin/*')
            && $response->isOk()
            && ! $response->headers->has('X-Inertia')
            && str_starts_with($response->headers->get('Content-Type', ''), 'text/html')) {
            $request->session()->reflash();

            return Inertia::location($request->fullUrl());
        }

        return $response;
    }
}
