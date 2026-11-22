# React dashboard

Inertia + React frontend for the admin dashboard. Laravel keeps routing, auth, validation and
persistence; React renders pages from typed props.

## Folder map

```
resources/js/dashboard/
├── app.tsx          createInertiaApp, page resolver, i18n and Tailwind entry
├── pages/           one file per Inertia component name (Dashboard/Preview.tsx, Dashboard/Orders/Index.tsx, Errors/403.tsx)
├── layouts/         persistent shell (DashboardLayout) and its parts
├── components/ui/   presentational primitives; no Inertia, no domain data
├── components/orders/ order filters and status/table presentation
│   └── chart/       ChartContainer, ChartTooltip, ChartLegend
├── hooks/           reusable behaviour (useTableQuery, usePermissions, useFlash)
├── lib/             pure helpers (cn, i18n)
├── assets/          brand mark imported by the shell
├── types/           shared models and paginator shapes
└── lang/            en.json and ar.json
```

Visual contract: [`docs/design-tokens.md`](../../../docs/design-tokens.md). Use semantic utilities
(`bg-surface`, `text-muted`, `border-subtle`, `bg-primary`); never a raw hex or a Tailwind palette
class.

## Recipes

**Add a page**

1. Create the default-exported component at `pages/<Name>.tsx`; file name = Inertia name.
2. Give it the shell with `Page.layout = (page) => <DashboardLayout>{page}</DashboardLayout>`; every
   dashboard page uses that one layout so the sidebar and header keep their state between visits.
3. Render it from the controller: `Inertia::render('<Name>', $props)`, passing plain arrays or a
   `JsonResource` — never an Eloquent model.
4. Declare a `Props` type and destructure it; strings go through `t()` and exist in both lang files.

**Add a form**

Use `useForm<FormShape>()` from `@inertiajs/react` with field names identical to the FormRequest.
The FormRequest is the only validation source; bind `errors.field` to `aria-invalid` and
`aria-describedby={`${id}-error`}` with `FieldError`. Disable submit while `processing` and close in
`onSuccess`; the redirect and flash toast confirm the result.

**Add a list filter**

Use `useTableQuery()`: `setParam`/`setParams` write to the query string, reset `page` to 1 and
visit with `preserveState`, `preserveScroll` and `replace`. Do not copy filters into React state.

**Add a permission-gated nav item**

Add the route name, Lucide icon, `labelKey`, exact seeded permission and `enabled` flag to
`layouts/nav.ts`, then add the label in both language files. Unbuilt routes stay disabled;
`Sidebar` also removes groups with no permitted children. `usePermissions().can()` is a UX check,
not a replacement for server authorization.

All internal links use Inertia `Link` and Ziggy's global `route()` from the Blade `@routes`
directive. Successful HTML responses from unmigrated admin routes become `Inertia::location()`
full-page visits in `HandleInertiaRequests`; React responses and authorization errors stay intact.
Once a route returns an Inertia page, navigation is automatically an Inertia visit.

`Header` consumes shared locale URLs and the authenticated admin. `UserMenu` is reused in the
header and sidebar; `auth.admin.image` is an absolute asset URL and missing photos fall back to
initials. Locale links are normal full-page visits; sign out uses the named POST route. Messages
and store-live status remain unavailable until a server source exists—never add sample counts.

**Locale and RTL**

App setup awaits i18next's language change from `initialPage.props.locale` before the first render.
Blade owns the root `lang`/`dir`; shell spacing and drawer placement use logical directions. Locale
URLs preserve the current path and query and force the selected prefix, matching the Blade menu.
Selecting English visits `/en` to reset the session, then Laravel redirects to the canonical
unprefixed URL. Navigation labels wrap instead of truncating; verify both languages at
360/768/1280/1440 and check menu/drawer Escape focus return when changing the shell.

**Flash and error handling**

`DashboardLayout` mounts `FlashToasts` once. `useFlash(onFlash)` requires a stable callback and
emits once per Inertia page visit; server messages are shown unchanged, errors assertively and
successes politely. Admin Inertia 403/404/500 responses use safe `Errors/<status>` pages, keeping
their HTTP status. Ordinary Blade/API responses are unchanged. `AppErrorBoundary` catches React
render failures outside Inertia and offers a full reload without exposing exception details.

**Add a primitive**

Put it in `components/ui`, forward the ref, type its props, style it with semantic utilities and add
a colocated `*.test.tsx`. Compose existing primitives before creating a variant.

**Add a chart**

Use `ChartContainer` (fixed height) with `chartAxisProps`, `chartGridProps` and `ChartTooltip`;
series colours come from `CHART_COLORS` / `--chart-*`.

## Commands

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint on resources/js/dashboard
npm run test        # Vitest + Testing Library
npm run format:check
npm run build
```

The component gallery is at `/admin/preview` and is registered for `local` and `testing` only.
