# AGENTS.md — Development Rules for hilwa_e-commerce

> This file is the **single source of truth** for every AI agent (and human) working on this project.
> If a rule here conflicts with old code in the repo, **the rule wins** — old code is legacy scheduled for refactoring.
> Read this file fully before writing or changing any code.

---

## 1. Project Snapshot

| Item | Value |
|---|---|
| Framework | Laravel 10.x on PHP 8.1 |
| Frontend (new) | React 18 + TypeScript + Inertia.js v2 + Vite 4 + Tailwind 3, source in `resources/js/dashboard` — see §11 |
| Frontend (legacy) | Blade + Bootstrap (Breeze auth), being replaced domain by domain |
| Dashboard controllers | `app/Http/Controllers/Dashboard` |
| Languages | en / ar via `mcamara/laravel-localization` and `spatie/laravel-translatable` |
| Auth & roles | Sanctum + `spatie/laravel-permission` (dashboard uses the `admin` guard) |
| Notifications UI | `realrashid/sweet-alert` (flash keys: `add-success`, `edit-success`, `delete-success`) |

### ⚠️ Version policy (non-negotiable)

- **Do NOT upgrade** Laravel, PHP, or any package version. The app stays on its current versions.
- No framework rewrites, no "modernize" PRs that change the stack. Behavior and versions stay put; only code structure changes.
- The React dashboard is the one approved stack addition. It must stay on **Laravel 10 / PHP 8.1 / React 18 / Vite 4 / Tailwind 3**-compatible majors (§11.1). Do not upgrade Vite, Tailwind, Vite plugins, or PHP packages as part of dashboard work.

---

## 2. Architecture — Service Layer Pattern

The project is being refactored into **four strict layers**. Every new feature and every refactored file must follow this flow:

```
Route → FormRequest (validation only) → Controller (tiny) → Service (business logic) → Repository (data access) → Model
```

| Layer | Its ONLY responsibility | Must NEVER do |
|---|---|---|
| **FormRequest** | Declare `rules()`, `messages()`, `attributes()` | Business logic, DB access, file uploads, hashing, redirects |
| **Controller** | Take a validated Request, call **one** service method, return view/redirect/response | Business logic, Eloquent, transactions, file handling |
| **Service** | All business logic, orchestration, `DB::transaction`, try/catch, preparing data | Accept or touch an HTTP `Request` object, run Eloquent queries directly |
| **Repository** | Pure data access with Eloquent (get/find/create/update/delete) | Accept `Request` objects, contain business rules, upload files, return redirects |
| **Model** | Relationships, casts, scopes, accessors, translated attributes | Orchestration, HTTP awareness, multi-step writes |

### Data-flow rules

- Services **never** receive `Illuminate\Http\Request`. The controller extracts `$request->validated()` (or specific fields) and passes **arrays or ids** to the service.
- Repositories **never** receive `Request`. They accept plain arrays, models, or ids.
- File/image upload logic lives in a **service** (may reuse `App\Services\ImageService`), never in a Request or Repository.
- Multi-step writes (e.g. product + images + discounts) are wrapped in `DB::transaction` **inside the service**.

---

## 3. FormRequest Rules — validation only

A FormRequest may contain **only** these members:

| Member | Rule |
|---|---|
| `authorize()` | Required by the framework — return `true` (or a one-line permission check). No logic. |
| `rules()` | Validation rules only. |
| `messages()` | Custom error messages only (from `lang/` files when they exist). |
| `attributes()` | Custom attribute names, optional. |
| `withValidator()` | Cross-field / array-shape validation only. Add errors with `$validator->errors()->add(...)`; no DB, uploads, redirects, or other side effects. Prefer `withValidator()` over `after()` callbacks for repeated checking. |

**Forbidden inside FormRequests:**

- Any method that writes to the DB, uploads files, hashes passwords, sends mail, dispatches jobs, or **returns a redirect** (the old `run($id)` pattern is banned and must be deleted).
- `use` of `Hash`, `DB`, `Auth`, or model writes inside a request.
- Breeze scaffolding logic such as `authenticate()` / `ensureIsNotRateLimited()` — that logic belongs in an `AuthService` (or similar service), not in the request.
- `prepareForValidation()` is allowed only for pure input reshaping (trimming/merging fields) — no side effects, and prefer to avoid it.

**Rule of thumb:** if a request file would still make sense with the word "validate" as its only job description, it is correct.

---

## 4. Controllers — tiny only

A controller method does exactly this:

1. Inject the validated `XxxRequest`.
2. Call **one** service method with `$request->validated()` (or explicit fields).
3. Return the view / redirect / JSON response with the flash message.

For React pages step 3 returns `Inertia::render('Dashboard/<Domain>/<Page>', $props)` instead of `view()`. Build `$props` from the service result as **plain arrays** (or a `JsonResource`); never pass a raw Eloquent model or sensitive attributes (passwords, tokens, full emails) to the client. The rest of this section still applies unchanged.

Exceptions:

- `create()` / `edit()` may fetch lookup lists (categories, units, states…) for the form. Prefer getting them from the same domain's service; direct repository injection for these read-only lookups is tolerated but must be moved into a service when the file is touched for a real change.
- **No try/catch in controllers** — error handling lives in services and the exception handler.
- No Eloquent, no business conditions, no file handling in controllers.

---

## 5. Services — the brain

- One service per domain, named `XxxService`: `app/Services/ProductService.php`, `app/Services/OrderService.php`, etc.
- Constructor-inject the repositories the service needs.
- If a repository has an interface, bind it in `AppServiceProvider` (`$this->app->bind(ProductRepositoryInterface::class, ProductRepository::class);`) and type-hint the interface everywhere.
- **Every public service method wraps its body in try/catch:**

```php
public function createProduct(array $data): Product
{
    try {
        return DB::transaction(function () use ($data) {
            // orchestrate repositories, uploads, related models
        });
    } catch (Throwable $e) {
        Log::error('Product creation failed', ['error' => $e->getMessage(), 'data' => $data]);
        throw $e; // or convert to a domain exception with a clear message
    }
}
```

- Catch **specific** exceptions first; `Throwable` last.
- **Never swallow exceptions silently.** Catch → log with context → rethrow or convert to a meaningful exception. The user must always get a clear failure message.
- A service method that fails must not leave partial writes behind → use transactions.

---

## 6. Repositories — pure data access

- One repository per model in `app/Repositories/`, implementing a per-domain interface in `app/Interfaces/`.
- The old generic `BasicRepositoryInterface` (`create($request)` / `update($request, $id)`) has been **removed**; interfaces must be domain-specific and accept arrays/ids, never `Request`.
- Repositories return models/collections/bool — **never** views, redirects, or flash messages.
- Complex repeated queries may live as query scopes on the model or dedicated repository methods — still no business decisions.

---

## 7. Error Handling Policy

- Expected/domain failures (not found, duplicate, invalid state) → throw or convert to exceptions with meaningful messages (`ModelNotFoundException` from `findOrFail`, or custom exceptions in `app/Exceptions/`).
- Unexpected failures → bubble up to `app/Exceptions/Handler.php`; services log context before rethrowing.
- User feedback keeps the existing dashboard convention: flash keys `add-success` / `edit-success` / `delete-success` with `success_messages.*` lang keys; failures flash an `error` key with a clear message.
- React pages receive the same flashes through the shared `flash` prop (`HandleInertiaRequests`) and show them as toasts. Validation failures redirect back with `errors`; never build a parallel message system.
- **No** `dd()`, `dump()`, `var_dump()`, or empty catch blocks in committed code.

---

## 8. SOLID & Clean Code — always applied

- **S** — Single responsibility: one class, one reason to change. Service = orchestration; Repository = persistence; never both in one class.
- **O** — Open/closed: add new methods/classes to extend behavior; don't stuff boolean flags into old methods.
- **L** — Liskov: any repository implementation behind an interface must be substitutable without surprises.
- **I** — Interface segregation: small domain-specific interfaces; no god-interfaces forcing unused methods.
- **D** — Dependency inversion: depend on interfaces, bound in `AppServiceProvider`; controllers know services, services know repository interfaces — never the reverse.
- Clean code: meaningful names, early returns, methods under ~30 lines (extract when longer), typed signatures where PHP 8.1 allows, no dead code or commented-out blocks — delete them.
- Run `vendor/bin/pint` on touched files before finishing any task.

---

## 9. Refactoring Ground Rules

- Refactor work happens **on refactor branches only** (e.g. `refactor/service-architecture`).
- Small, verifiable commits — **one domain per commit** (e.g. `refactor: extract ProductService from ProductRepository`).
- **Preserve behavior exactly**: same routes, same validation messages, same flash keys, same translations — unless the task explicitly says otherwise.
- Never edit `vendor/`, migration history, or compiled assets.
- New code follows these rules even if surrounding old code doesn't. When you touch an old file for a small change, bring that file's layer violations back in line **in the same commit**.
- Legacy patterns you will meet and must replace when encountered: logic in FormRequests (`run($id)`), repositories accepting `Request`, controllers doing service work, logic without try/catch.

---

## 10. Agent Workflow — how to work in this repo

1. **Read before writing**: the controller, service, repository, and request of the domain you're touching. For a React page, also read the matching Figma node (§11.13).
2. Check the current branch — refactor work only on `refactor/*`; dashboard work only on `feat/dashboard-*`; docs on `docs/*`; never directly on `main`.
3. Make the smallest correct change that satisfies Section 2's layering and, for UI, Section 11.
4. **Verify before claiming done**: backend — `php artisan test` when tests cover the area; otherwise at minimum `php artisan route:list`, `php artisan migrate:status` (read-only check), and `vendor/bin/pint --test` on touched files. Frontend — `npm run typecheck`, `npm run lint`, `npm run test` (when logic changed), and `npm run build`. Report the evidence.
5. Finish the report with: what changed, which rules it satisfies, and which legacy violations remain nearby.

### Lessons learned during the service-layer refactor

- Cross-field array checks belong in `withValidator()`. A failed plain POST redirects back with errors (302), so tests assert `assertRedirect()->assertSessionHasErrors(...)`, not `assertUnprocessable()`.
- MySQL enum columns (for example `stock_status`) reject integer fixtures — use the string form (`'0'`) in tests and payloads.
- Guarded attributes (for example `password` on `User`) must be written with `forceFill()` in repositories; plain assignment silently drops them.
- Delete old uploaded files only after the new row is persisted, so a failed write cannot destroy the only copy.
- Pin broken legacy relations (for example `relatedProducts`, `childCategories`) with raw pivot-row assertions. Fixing them is a separate behavior change, not part of a behavior-preserving refactor.
- Dynamic form keys (for example `old_variant_image{id}`) cannot be enumerated in `$request->only()`; pass `$request->all()` (an array, never the Request object) to the service and keep validation in the FormRequest.

## 11. React Dashboard — Inertia.js + TypeScript

The dashboard is being rebuilt as a React frontend **inside** this Laravel app using Inertia.js. Do **not** build a separate SPA, a separate repository, or a JSON API for it. Laravel keeps routing, authentication, validation, authorization and persistence; React renders pages, layouts and forms.

**Design source of truth:** [Figma — E-commerce](https://www.figma.com/design/Cnh7sFCSJuouecdVp03Lfk/E-commerce). The file is not finished; §11.13 defines how to handle missing screens.

### 11.1 Stack (pinned)

| Piece | Choice | Constraint |
|---|---|---|
| Bridge | `inertiajs/inertia-laravel` ^2.0 + `@inertiajs/react` ^2.0 | Inertia **v3 requires PHP 8.2 + Laravel 11.35+** — do not use it here |
| Language | TypeScript 5.x, `strict: true` | no JavaScript page/component files |
| Build | Vite 4 + `@vitejs/plugin-react` ^4 | matches the existing Vite; do not upgrade to Vite 5/6 |
| Styling | Tailwind 3 (existing) + CSS variables | no Bootstrap/MUI/AntD/Chakra in React |
| Primitives | Radix UI + `class-variance-authority` + `clsx` + `tailwind-merge`, vendored shadcn/ui style | components live in the repo; the shadcn CLI's Tailwind-v4 defaults do not apply |
| Routing | Laravel named routes + Ziggy ^2 | no React Router |
| Forms | Inertia `useForm` + Laravel FormRequest | server validation is the only source of truth |
| i18n | `i18next` + `react-i18next`, JSON in `resources/js/dashboard/lang` | en + ar, RTL |
| Icons | `lucide-react` | one icon set |
| Charts | `recharts` ^2.12 | React 18 compatible; only through `components/ui/chart`, colours from `--chart-*` |
| Frontend tests | Vitest **0.34** + Testing Library 14 + jsdom | Vitest 1.x requires Vite 5 — do not upgrade |

**Dependency rule:** add a package only in the PR that uses it, only if compatible with Laravel 10 / PHP 8.1 / React 18 / Vite 4 / Tailwind 3, and commit `package-lock.json` / `composer.lock`. Never add a second router, state manager, data-fetching layer, or component framework. The wiring PR must also add the `typecheck`, `lint`, `format:check` and `test` npm scripts used in §11.14.

### 11.2 Directory layout

```
resources/js/dashboard/
├── app.tsx                     # createInertiaApp, Ziggy, i18n, providers
├── layouts/                    # DashboardLayout, AuthLayout (persistent)
├── pages/                      # one file per Inertia component name
│   └── Dashboard/Products/Index.tsx
├── components/
│   ├── ui/                     # Button, Input, Dialog, Table… no domain logic
│   └── <domain>/               # ProductTable, ProductForm, StockBadge…
├── hooks/                      # usePermissions, useFlash, useTableQuery…
├── lib/                        # cn(), formatters, lookup client
├── types/                      # PageProps, shared props, models, Paginated<T>
└── lang/                       # en.json, ar.json
resources/views/dashboard-react.blade.php   # Blade root: @inertia + @routes
```

- `Inertia::render('Dashboard/Products/Index')` **must** resolve to `pages/Dashboard/Products/Index.tsx` — names and case are part of the contract.
- One component per file; file name = component name. No `index.ts` barrels.
- Dependency direction: `pages → components/<domain> → components/ui`; `ui` imports nothing from pages or domains. Hooks/lib may be imported by any layer.

### 11.3 Request lifecycle and data flow

```
routes/admin.php → FormRequest → Controller → Service → Repository → Model
                                        ↓
                     Inertia::render('Dashboard/…', $props)
                                        ↓
                     page component (typed props) → domain components → ui
```

- **Page data comes from props only.** No `useEffect` fetching, no React Query/SWR, no client-side cache of server data.
- Mutations go through `useForm` / `router` to a **named** route; the server redirect decides the next page and the props are refreshed by Inertia.
- Dependent-select lookups may use the already-installed `axios` against a named GET route. That is the only allowed client fetch, and it must never define page state.
- After a mutation, do not hand-patch client state; let the redirect + fresh props be the sync.

### 11.4 Routing, navigation and permissions

- Generate every URL with Ziggy: `route('products.edit', product.id)`. No hardcoded paths or string concatenation.
- Use `<Link>` for internal navigation; `router.visit()` for programmatic visits. A plain `<a href>` is allowed only for external links and locale switches; logout posts through `router.post`.
- Navigation lives in one typed config (e.g. `layouts/nav.ts`), each item carrying its `route`, icon, label key and required permission (`view_customer`, `view_driver`, `view_unit`… exactly as seeded). Filter by the permissions shared in props; the server middleware/policy remains the real gate.
- Filters, sorting and pagination belong in the query string, sent with `router.get(route(...), params, { preserveState: true, preserveScroll: true, replace: true })`. Validate them server-side.
- Keep existing URLs, route names, `auth:admin` middleware and locale prefix. A migration must not change a bookmarkable URL.

### 11.5 Pages, layouts and components

- Pages receive props, compose components, and declare their layout. Layouts are persistent so the sidebar state and scroll do not reset between visits.
- The dashboard shell (sidebar, header, workspace indicator, language menu, user menu) is one `DashboardLayout`; auth screens get a separate `AuthLayout`.
- `components/ui` is presentational and accessible: props in, markup out. It never imports `usePage`, `useForm`, `router`, or domain code.
- `components/<domain>` may use hooks and compose `ui`; it receives data via props and does not read page props directly.
- Hooks encapsulate reusable behavior (`usePermissions`, `useFlash`, `useTableQuery`) and start with `use`.
- `lib` holds pure functions only (formatting, `cn`, query builders) — no React, no side effects.
- Each page has exactly one `<h1>`; set the document title through Inertia's `title` callback.

### 11.6 Shared props and security

- `HandleInertiaRequests` shares only: the authenticated **admin** (`id`, `first_name`, `last_name`, `email`, `image` — the `Admin` model has no `name`), permissions, role name, locale, `flash`, app name and currency. Use lazy closures; resolve the `admin` guard, not the default guard.
- Never pass a whole Eloquent model, `->toArray()` on a sensitive model, passwords, remember tokens, API keys, or other users’ private data. Use explicit arrays or a `JsonResource`.
- `VITE_*` values are public — no secrets.
- Hiding a button by permission is UX only. Every Inertia route keeps its permission middleware, and every mutation keeps its policy check.
- CSRF is handled by Inertia/Laravel. Never disable it or add a manual token header.

### 11.7 Forms, validation and uploads

- One `useForm<FormShape>()` per form, initialized from props with names identical to the FormRequest fields.
- **Validation lives in the FormRequest.** Do not duplicate rule sets in TypeScript; optional client checks are UX hints only.
- Bind `errors.field` to the input (`aria-invalid`, `aria-describedby`); disable submit while `processing`; keep the form open on server errors.
- On success: close/reset in `onSuccess` and let the redirect + flash toast confirm. No manual success state.
- Use `transform()` for payload shaping; never mutate `data` in place.
- File uploads: keep `File` objects in the form, use `forceFormData`, show `progress`, revoke preview object URLs on cleanup. Storage stays in the service layer.
- Destructive actions use an accessible `Dialog`, never `window.confirm`, `alert`, or `prompt`.

### 11.8 Client state

- Local `useState` for UI state; query string for list state; Inertia props for server state; React Context only for layout/theme/i18n/permissions.
- No Redux, MobX, Zustand, Jotai, TanStack Query or SWR. If a genuine cross-page client store appears, stop and get approval before adding one.
- `localStorage` is allowed only for namespaced UI preferences (e.g. `hilwa.dashboard.sidebar`), never for server data or auth.
- No `useEffect` that copies props into state; derive instead.

### 11.9 TypeScript

- `strict: true`; no `any`; use `unknown` at boundaries and narrow. No non-null `!` or `as` casts to silence the compiler.
- `types/inertia.d.ts` augments Inertia's `PageProps` with `SharedData`; each page declares its own `Props` type and typed `usePage<PageProps>()`.
- Model types live in `types/models.ts`, with `Paginated<T>` matching Laravel's paginator shape.
- Types must mirror FormRequest/Resource shapes. When the server shape changes, update the types in the **same commit**.
- Use the `@/` alias for `resources/js/dashboard` (configured in both `tsconfig.json` and Vite), not `../../../` chains.
- Default exports are reserved for Inertia page components. Everything else uses named exports.

### 11.10 Styling and design tokens

- Implement Figma **variables** as CSS custom properties, mapped once in `tailwind.config.js`. Use semantic utilities (`bg-surface`, `text-muted`, `border-subtle`), never raw hex or magic pixel values in components.
- Add `./resources/js/**/*.{ts,tsx}` to the Tailwind `content` array. Without it, classes are purged in production.
- Use `cn()` for conditional classes and CVA for variants; inline `style` only for computed values (chart geometry, progress width).
- Bootstrap CSS/JS and jQuery stay in the legacy Blade pages; never import them into the React tree.
- Mobile-first responsive; verify at 360, 768, 1280 and 1440 widths. Sidebar collapses to a drawer.
- RTL: use logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `start-*`) and let the root `dir` come from the locale. Directional icons must flip.
- No dark mode until the design defines tokens for it.

### 11.11 Language and RTL

- Every visible string — labels, placeholders, aria-labels, toasts, empty states — goes through `t('domain.section.label')`. No hardcoded English or Arabic in components.
- Add each key to both `lang/en.json` and `lang/ar.json` in the same commit. Keep key names stable and grouped by domain.
- Dates, numbers and currency use `Intl.*` with the shared locale/currency; do not add moment/dayjs.
- Server validation messages remain in PHP `lang/{en,ar}` and are rendered exactly as returned.
- Locale switching goes through the existing Laravel route and a normal visit; do not simulate it in React state.

### 11.12 Accessibility

- Semantic HTML first; every input has a `<label>`, every icon-only button an `aria-label`, every error an association.
- Keyboard operable throughout; visible focus ring; Radix primitives for dialog, menu, select, tabs and tooltip.
- No clickable `<div>`/`<span>` without role and key handling.
- Toasts use `role="status"`/`aria-live="polite"`; errors use `aria-live="assertive"`.
- Respect `prefers-reduced-motion`; contrast at least WCAG AA.
- Accessibility is not optional polish — a page that fails it is not done.

### 11.13 Figma workflow

- Before building a screen, read its node in the Figma file and its screenshot (Figma MCP), and load the design-to-code guidance first.
- Load `.opencode/skills/hilwa-design` before any UI work: it holds the palette, type and spacing scale, state rules, the AI-slop blocklist and the Figma comparison procedure.
- Map the design to existing `components/ui` and tokens **before** writing new components. Prefer adapting an existing component over creating a second variant.
- Never paste generated Figma code as-is. Rewrite it into typed components, semantic tokens and accessible primitives.
- Compare the rendered page with the Figma screenshot at 1440 px. A deliberate deviation must be listed in the PR description.
- The file currently contains the shell and Dashboard only. For missing screens: reuse established patterns, keep the same spacing/typography/color tokens, and record the gap. Do not invent a new visual language or new brand colors.
- The design includes permission-aware nav items (`| view_customer`, `| view_driver`, …); keep those names exactly.

### 11.14 Testing and verification

| Check | Command | Required when |
|---|---|---|
| PHP feature tests | `php artisan test` (targeted filter while iterating, full suite before handoff) | every page/route/controller/service change |
| Inertia assertions | `assertInertia(fn (Assert $page) => $page->component('Dashboard/Products/Index')->has('products.data'))` | every new or changed Inertia page |
| Frontend logic tests | `npm run test` (Vitest 0.34 + RTL) | hooks, formatters, non-trivial components |
| Types | `npm run typecheck` (`tsc --noEmit`) | every frontend change |
| Lint/format | `npm run lint`, `npm run format:check` (ESLint + Prettier) | every frontend change |
| Production build | `npm run build` | every frontend change; catches unresolved imports |
| PHP format | `vendor/bin/pint --test` (or `pint` on touched files) | every PHP change |
| Routes | `php artisan route:list` | any route/middleware change |
| Manual pass | keyboard-only + 360/1440 screenshots + Figma compare | every UI change |

- Every page test asserts: component name, key props, authentication guard, and permission denial (403).
- Mutation tests assert: redirect, flash key, database state, and validation errors (`assertRedirect()->assertSessionHasErrors(...)`, not `assertUnprocessable()`, for non-Inertia POSTs).
- No snapshot tests. Test behavior, not markup.
- Frontend tests are colocated as `*.test.tsx`; use Testing Library queries by role/label, not CSS classes.

### 11.15 Documentation and naming

- Every exported component and hook gets a one-line JSDoc saying what it does; document non-obvious props and side effects. Comments explain **why**, never what the code already says.
- Maintain `resources/js/dashboard/README.md` with the folder map and short recipes: add a page, add a form, add a permission-gated nav item. Update it when a convention changes.
- Naming: PascalCase components/files/types, `useX` hooks, camelCase functions/variables, `UPPER_SNAKE` only for true constants. Test files `*.test.tsx` sit next to the subject.
- Page filenames mirror the Inertia name segment-for-segment (`Dashboard/Products/Edit` → `pages/Dashboard/Products/Edit.tsx`).
- Delete dead code, commented-out blocks and unused exports — no "for later" scaffolding.

### 11.16 Migration and coexistence

- Adopt React **route by route**. One domain per PR; the previous Blade page stays functional until its React replacement reaches parity and its tests pass.
- Keep `resources/js/app.js` (Alpine) for Blade pages and add a separate `resources/js/dashboard/app.tsx` entry for Inertia. Do not merge the entries or load Alpine inside React pages.
- Use a separate root view (`dashboard-react.blade.php`) with `@routes`, `@viteReactRefresh`, `@vite(['resources/js/dashboard/app.tsx'])`, `@inertiaHead` and `@inertia`. Register `HandleInertiaRequests` in the `web` middleware group.
- For each migrated route keep the URL, route name, `auth:admin` guard, permission middleware and flash keys unchanged.
- Delete the old Blade view, its JS and Bootstrap-only markup only after parity + tests. No permanent dual implementations, no runtime "useReact" flags.
- New dashboard features are React-only. Do not add features to the Blade dashboard.
- Suggested order: shell + Dashboard → products/categories/attributes/units/stores → customers/drivers → the new domains in the Figma nav (orders, reports, marketing, comments…) as separate feature work → definitions/system last.
- When `npm` scripts are added, update the detected commands in `.harness/project.json`.

### 11.17 Banned in the React dashboard

`react-router` · Redux/MobX/Zustand/Jotai · TanStack Query/SWR · MUI/AntD/Chakra/Bootstrap-React/jQuery · moment.js · class components · `any` · `useEffect` data fetching · hardcoded URLs · `alert`/`confirm`/`prompt` · inline hex colors · direct DOM manipulation · `dangerouslySetInnerHTML` (unless sanitized server-side and explicitly reviewed) · duplicated validation rules · barrel files · `console.log` in committed code.

### 11.18 Definition of done (frontend)

A dashboard change is done only when:

1. Types, lint, tests and `npm run build` pass; PHP tests and Pint pass for the backend side.
2. The page has an `assertInertia` test (component + key props + permission) and mutations are covered.
3. Props are typed, no `any`, no unresolved import, no console errors.
4. Strings exist in both `en` and `ar`; RTL is checked; keyboard and screen-reader basics pass.
5. The result matches the Figma node at 1440 px, or the deviation is documented.
6. The Blade equivalent is deleted only if parity is complete; otherwise the route is left on Blade.
7. The PR states what changed, which rules it satisfies, and any remaining legacy violations nearby.

<!-- project-harness:start -->
## Agent Harness

This repository uses a portable project harness. Read `.harness/project.json`,
`.harness/features.json`, and `.harness/progress.md` before changing code.

### Work rules

- Work on one feature at a time; do not start another until the current one is verified.
- Inspect existing patterns before editing and keep changes within the active feature.
- Do not claim completion without recorded verification evidence.
- Treat unavailable checks and failed checks as incomplete, not passing.
- Preserve unrelated work and report blockers explicitly.

### Lifecycle

```bash
~/.copilot/skills/project-harness/scripts/harness verify
~/.copilot/skills/project-harness/scripts/harness handoff
```

Review detected commands in `.harness/project.json`; update them when project
tooling changes.
<!-- project-harness:end -->
