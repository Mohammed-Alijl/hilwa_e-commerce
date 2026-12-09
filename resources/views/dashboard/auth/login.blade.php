<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>{{ __('auth.login.title') }} · Hilwa</title>

        @vite(['resources/css/dashboard.css'])
    </head>

    <body class="font-dashboard antialiased bg-background text-foreground">
        <main class="relative flex min-h-screen items-center justify-center p-4">
            {{-- Full-page locale link keeps Laravel's locale middleware the source of truth.
                 forceDefaultLocation keeps the /ar prefix so LocaleSessionRedirect can leave the en session. --}}
            @php($otherLocale = app()->getLocale() === 'ar' ? 'en' : 'ar')
            <a href="{{ LaravelLocalization::getLocalizedURL($otherLocale, null, [], true) }}"
                aria-label="{{ __('auth.login.language') }}"
                class="absolute top-4 start-4 inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                {{ strtoupper($otherLocale) }}
            </a>

            <div class="w-full max-w-md">
                <div class="mb-8 flex flex-col items-center gap-3 text-center">
                    <div class="flex items-center gap-2.5">
                        <img src="{{ asset('img/hilwa-mark.svg') }}" alt="" width="36" height="36" class="h-9 w-9" aria-hidden="true">
                        <span class="text-2xl font-semibold tracking-tight">hilwa</span>
                    </div>
                    <p class="text-sm text-muted">{{ __('auth.login.tagline') }}</p>
                </div>

                <section class="rounded-xl border border-subtle bg-surface p-6 md:p-8">
                    <div class="mb-6 text-center">
                        <h1 class="text-xl font-semibold">{{ __('auth.login.heading') }}</h1>
                        <p class="mt-1.5 text-sm text-muted">{{ __('auth.login.subheading') }}</p>
                    </div>

                    <form method="POST" action="{{ route('admin.login.store') }}" class="space-y-4">
                        @csrf

                        <div class="space-y-2">
                            <label for="email" class="text-sm font-medium text-foreground">{{ __('auth.login.email') }}</label>
                            <input id="email" name="email" type="email" dir="ltr" required autofocus
                                autocomplete="username" value="{{ old('email') }}"
                                placeholder="{{ __('auth.login.email_placeholder') }}"
                                class="block h-10 w-full rounded-lg border border-subtle bg-surface px-3 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 @error('email') border-danger @enderror"
                                @error('email') aria-invalid="true" aria-describedby="email-error" @enderror>
                            @error('email')
                                <p id="email-error" class="text-xs text-danger" role="alert">{{ $message }}</p>
                            @enderror
                        </div>

                        <div class="space-y-2">
                            <label for="password" class="text-sm font-medium text-foreground">{{ __('auth.login.password') }}</label>
                            <input id="password" name="password" type="password" dir="ltr" required
                                autocomplete="current-password"
                                placeholder="{{ __('auth.login.password_placeholder') }}"
                                class="block h-10 w-full rounded-lg border border-subtle bg-surface px-3 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 @error('password') border-danger @enderror"
                                @error('password') aria-invalid="true" aria-describedby="password-error" @enderror>
                            @error('password')
                                <p id="password-error" class="text-xs text-danger" role="alert">{{ $message }}</p>
                            @enderror
                        </div>

                        <label for="remember" class="flex w-fit items-center gap-2 text-sm text-muted">
                            <input id="remember" name="remember" type="checkbox" value="1"
                                class="h-4 w-4 rounded border-subtle text-primary focus:ring-2 focus:ring-ring">
                            {{ __('auth.login.remember') }}
                        </label>

                        <button type="submit"
                            class="inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                            {{ __('auth.login.submit') }}
                        </button>

                        {{-- Demo access is a local-only convenience; never render it with debug off. --}}
                        @if(config('app.debug'))
                            <button type="button" id="demo-login"
                                class="inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-subtle bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                                {{ __('auth.login.demo') }}
                            </button>
                        @endif
                    </form>

                    @if(config('app.debug'))
                        <script>
                            document.getElementById('demo-login').addEventListener('click', function () {
                                var form = this.form;
                                form.elements.email.value = 'admin@admin.com';
                                form.elements.password.value = '123456789';
                                form.submit();
                            });
                        </script>
                    @endif
                </section>
            </div>
        </main>
    </body>
</html>