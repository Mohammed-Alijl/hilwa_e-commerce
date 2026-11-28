<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @routes
        @viteReactRefresh
        @vite(['resources/js/dashboard/app.tsx'])
        @inertiaHead
    </head>
    <body class="font-dashboard antialiased">
        @inertia
    </body>
</html>
