<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>{{ __('auth.login.title') }} · Hilwa</title>

        @vite(['resources/css/dashboard.css'])
    </head>

    <body class="font-dashboard antialiased bg-surface text-foreground">
        <div class="flex min-h-screen flex-col lg:flex-row">
            {{-- Brand panel from the Figma split layout; the design's mobile frame is sign-in only. --}}
            <aside class="relative hidden shrink-0 flex-col justify-between overflow-hidden bg-foreground px-12 pt-12 pb-12 text-surface lg:flex lg:w-144">
                <div class="flex items-center gap-3.5">
                    <img src="{{ asset('img/login/mark.svg') }}" alt="" class="h-12 w-12" aria-hidden="true">
                    <div>
                        <p class="text-30 font-bold leading-[48px]">{{ __('auth.login.brand') }}</p>
                        <p class="text-9 font-medium leading-[15px] text-surface opacity-[0.76]">{{ __('auth.login.tagline') }}</p>
                    </div>
                </div>

                <div class="relative w-full max-w-[480px]">
                    {{-- Watermark sits behind the headline at 10% opacity, as in the design. --}}
                    <img src="{{ asset('img/login/watermark.svg') }}" alt="" aria-hidden="true"
                        class="pointer-events-none absolute top-10 end-11 h-[224px] w-[168px] opacity-10">
                    <div class="relative flex flex-col gap-6">
                        <p class="text-10 leading-4 tracking-[1.5px] text-surface opacity-[0.76] rtl:tracking-normal {{ app()->getLocale() === 'ar' ? 'font-semibold' : 'font-medium' }}">{{ __('auth.login.eyebrow') }}</p>
                        <p class="whitespace-pre-line text-44 font-semibold leading-[57px] rtl:leading-[66px]">{{ __('auth.login.panel_headline') }}</p>
                        <p class="whitespace-pre-line text-sm leading-[26px] text-surface opacity-[0.84]">{{ __('auth.login.panel_body') }}</p>
                    </div>
                </div>

                <div>
                    <span class="block h-px w-full bg-surface opacity-20"></span>
                    <div class="mt-4 flex items-center gap-2.5">
                        <img src="{{ asset('img/login/shield.svg') }}" alt="" class="h-5 w-5" aria-hidden="true">
                        <span class="text-xs leading-5 text-surface opacity-[0.84]">{{ __('auth.login.panel_note') }}</span>
                    </div>
                </div>
            </aside>

            <main class="flex min-h-screen w-full flex-col gap-6 bg-surface px-6 pb-6 pt-6 lg:px-14 lg:pb-9 lg:pt-12">
                <header class="flex h-10 items-center justify-between">
                    <span class="text-xs text-muted">{{ __('auth.login.topbar') }}</span>

                    {{-- Full-page locale link keeps Laravel's locale middleware the source of truth.
                         forceDefaultLocation keeps the /ar prefix so LocaleSessionRedirect can leave the en session. --}}
                    @php($otherLocale = app()->getLocale() === 'ar' ? 'en' : 'ar')
                    <a href="{{ LaravelLocalization::getLocalizedURL($otherLocale, null, [], true) }}"
                        aria-label="{{ __('auth.login.language') }}"
                        class="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                        {{ strtoupper($otherLocale) }}
                    </a>
                </header>

                {{-- Body centers the 400px form both ways inside the 752px column, as in Figma. --}}
                <div class="flex flex-1 items-center justify-center">
                    <div class="flex w-full max-w-[400px] flex-col gap-6">
                        <div>
                            {{-- flex wrapper: a plain block would put the badge on a baseline line box and push it 3px down. --}}
                            <div class="flex">
                                <span class="inline-flex items-center rounded-lg bg-accent px-2.5 py-1 text-10 font-medium leading-[14px] text-accent-foreground">{{ __('auth.login.badge') }}</span>
                            </div>
                            <h1 class="mt-2.5 text-32 font-semibold leading-[50px]">{{ __('auth.login.heading') }}</h1>
                            <p class="mt-2.5 text-13 leading-[21px] text-muted">{{ __('auth.login.subheading') }}</p>
                        </div>

                        <form method="POST" action="{{ route('admin.login.store') }}" class="relative flex flex-col gap-6">
                            @csrf

                            <div class="flex flex-col gap-5">
                                <div>
                                    <label for="email" class="block text-13 leading-[21px] text-muted">{{ __('auth.login.email') }}</label>
                                    <div class="relative mt-2">
                                        <img src="{{ asset('img/login/mail.svg') }}" alt="" aria-hidden="true"
                                            class="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2">
                                        <input id="email" name="email" type="email" dir="ltr" required autofocus
                                            autocomplete="username" value="{{ old('email') }}"
                                            placeholder="{{ __('auth.login.email_placeholder') }}"
                                            class="block h-13 w-full rounded-xl border border-subtle bg-surface ps-12 pe-4 text-15 text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 @error('email') border-danger @enderror"
                                            @error('email') aria-invalid="true" aria-describedby="email-error" @enderror>
                                    </div>
                                    @error('email')
                                        <p id="email-error" class="mt-2 text-xs text-danger" role="alert">{{ $message }}</p>
                                    @enderror
                                </div>

                                <div>
                                    <label for="password" class="block text-13 leading-[21px] text-muted">{{ __('auth.login.password') }}</label>
                                    <div class="relative mt-2">
                                        <img src="{{ asset('img/login/lock.svg') }}" alt="" aria-hidden="true"
                                            class="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2">
                                        <input id="password" name="password" type="password" dir="ltr" required
                                            autocomplete="current-password"
                                            placeholder="{{ __('auth.login.password_placeholder') }}"
                                            class="block h-13 w-full rounded-xl border border-subtle bg-surface ps-12 pe-13 text-15 text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 @error('password') border-danger @enderror"
                                            @error('password') aria-invalid="true" aria-describedby="password-error" @enderror>
                                        <button type="button" id="toggle-password" aria-label="{{ __('auth.login.show_password') }}"
                                            class="absolute end-[7px] top-1/2 -translate-y-1/2 rounded p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                            <img src="{{ asset('img/login/eye.svg') }}" alt="" class="h-5 w-5" aria-hidden="true">
                                        </button>
                                    </div>
                                    @error('password')
                                        <p id="password-error" class="mt-2 text-xs text-danger" role="alert">{{ $message }}</p>
                                    @enderror

                                    <label for="remember" class="mt-5 flex h-11 w-fit items-center gap-2.5 text-xs text-muted">
                                        <input id="remember" name="remember" type="checkbox" value="1"
                                            class="h-[18px] w-[18px] rounded border-subtle text-primary focus:ring-2 focus:ring-ring">
                                        {{ __('auth.login.remember') }}
                                    </label>
                                </div>
                            </div>

                            <button type="submit"
                                class="inline-flex h-13 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                                {{ __('auth.login.submit') }}
                                <img src="{{ asset('img/login/arrow.svg') }}" alt="" aria-hidden="true"
                                    class="pointer-events-none h-[18px] w-[18px] rtl:-scale-x-100">
                            </button>

                            <p class="flex items-center justify-center gap-2.5 text-center text-11 leading-[18px] text-muted">
                                <img src="{{ asset('img/login/lock-small.svg') }}" alt="" class="h-3.5 w-3.5" aria-hidden="true">
                                {{ __('auth.login.staff_notice') }}
                            </p>

                            {{-- Demo access is a local-only convenience; never render it with debug off.
                                 Absolute so it never shifts the Figma-centered form above it. --}}
                            @if(config('app.debug'))
                                <button type="button" id="demo-login"
                                    class="absolute inset-x-0 top-full mt-6 inline-flex h-13 w-full items-center justify-center whitespace-nowrap rounded-xl border border-subtle bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                                    {{ __('auth.login.demo') }}
                                </button>
                            @endif
                        </form>
                    </div>
                </div>

                <footer class="border-t border-subtle text-start">
                    <p class="text-xs leading-5 text-muted">{{ __('auth.login.footer_access') }}</p>
                    <p class="mt-2 text-10 leading-4 text-muted">{{ __('auth.login.footer_copy') }}</p>
                </footer>
            </main>
        </div>

        <script>
            (function () {
                var toggle = document.getElementById('toggle-password');
                var password = document.getElementById('password');
                toggle.addEventListener('click', function () {
                    var revealed = password.type === 'password';
                    password.type = revealed ? 'text' : 'password';
                    toggle.setAttribute('aria-label', revealed
                        ? '{{ __('auth.login.hide_password') }}'
                        : '{{ __('auth.login.show_password') }}');
                });
            })();
        </script>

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
    </body>
</html>
