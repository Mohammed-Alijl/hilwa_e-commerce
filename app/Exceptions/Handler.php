<?php

namespace App\Exceptions;

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class Handler extends ExceptionHandler
{
    public function render($request, Throwable $e): Response
    {
        $response = parent::render($request, $e);
        $status = $response->getStatusCode();

        if (! $request->header('X-Inertia')
            || ! $request->is('admin', 'admin/*', '*/admin', '*/admin/*')
            || ! in_array($status, [403, 404, 500], true)) {
            return $response;
        }

        // Missing routes bypass web middleware; explicitly restore only safe shared props.
        $middleware = app(HandleInertiaRequests::class);
        Inertia::setRootView($middleware->rootView($request));
        Inertia::share($middleware->share($request));
        Inertia::version($middleware->version($request));

        return Inertia::render('Errors/'.$status)->toResponse($request)->setStatusCode($status);
    }

    /**
     * The list of the inputs that are never flashed to the session on validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     */
    public function register(): void
    {
        $this->reportable(function (Throwable $e) {
            //
        });
    }
}
