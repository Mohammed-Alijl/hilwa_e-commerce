# React E-commerce Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Blade dashboard with a React 18 + TypeScript + Inertia.js v2 dashboard that matches the Figma design, ships the analytics dashboard with real order data, then migrates every existing dashboard domain and enables the new modules from the Figma navigation.

**Architecture:** Laravel keeps routing, auth, validation, authorization and persistence. Inertia renders typed React pages from named routes; the server returns plain props and the client never fetches page data. Backend layers stay `Route → FormRequest → Controller → Service → Repository → Model`; frontend layers are `pages → components/<domain> → components/ui`. Both Vite entries coexist until the last Blade page is removed.

**Tech Stack:** Laravel 10.10 · PHP 8.1 · Inertia Laravel v2 · React 18.3 · TypeScript 5 · Inertia React v2 · Vite 4 · Tailwind 3.3 · Ziggy 2 · Radix UI · Recharts 2 · i18next · PHPUnit 10 · Vitest 0.34 · Testing Library 14.

**Spec:** `AGENTS.md` §11 (rules, layout, verification) and the Figma file [E-commerce](https://www.figma.com/design/Cnh7sFCSJuouecdVp03Lfk/E-commerce), frame `01 · Dashboard · English` (node `2:43`).

---

## Global Constraints

- **Versions are fixed:** Laravel 10 / PHP 8.1 / React 18 / Vite 4 / Tailwind 3 / Inertia **v2** / Vitest **0.34**. Do not upgrade an existing package; Inertia v3 requires PHP 8.2 + Laravel 11.35.
- **Branches:** every task runs on a `feat/dashboard-*` branch, one domain or phase slice per PR, never directly on `main`.
- **Routes never change:** keep URL, route name, `auth:admin` guard, permission middleware and flash keys (`add-success`, `edit-success`, `delete-success`, `error`).
- **Props are whitelisted:** no raw Eloquent models, passwords, tokens, or other users' private data cross into React.
- **Server validation is the only validation:** no duplicated rule sets in TypeScript.
- **Dashboard timezone is `Asia/Riyadh`; currency is `SAR`.** All “today” boundaries, chart buckets, and displayed times use that timezone.
- **Permissions are exactly the seeded names** (`view_order`, `add_order`, `edit_order`, `view_product`, `view_customer`, …). UI hiding is never authorization. Note `view_contact-request` really contains a hyphen.
- **Permission checks live in the controller constructor** (`$this->middleware('permission:view_x', ['only' => [...]])`), not in `routes/admin.php`. When a controller moves to Inertia, its constructor middleware stays untouched — that is what keeps the 403 tests passing.
- **TDD:** every logic change starts with a failing test. No completion claim without command output.
- **Verification for every task:** `php artisan test` (targeted or full) · `vendor/bin/pint --test` on touched PHP · `npm run typecheck` · `npm run lint` · `npm run test` · `npm run build` when the task touches frontend.
- **Blade until parity:** a Blade page is deleted only after its React replacement passes feature tests and a manual visual check.
- **Figma is the visual source of truth.** Missing screens reuse established components and tokens; never invent new colors or a second visual language.
- **No new dependency outside this plan.** Add the specific Radix package in the task that uses it; no second router, state manager, data-fetching library, or component kit.
- **Harness note:** `.harness/project.json` still records “dependency versions are frozen; do not run install” — that note was written for the PHP refactor. Task 0.1 is the approved exception: add only the packages listed in Phase 0, keep every existing pinned version unchanged, and let Task 0.5 update the harness commands and notes.

---

## Scope

**Committed in this plan (Phases 0–5, 8):**

1. Inertia/React foundation and a local walking skeleton.
2. Design tokens + component library from the Figma shell/dashboard.
3. App shell: sidebar, header, user/language menus, flash toasts, RTL.
4. **Orders domain (new backend)** + Orders UI — the dashboard's data source.
5. Analytics dashboard page matching the Figma frame, with real data.
6. Migration of all 14 existing dashboard domains to React.
7. Hardening, accessibility, performance, cutover, Blade removal.

**Gated on design + product decisions (Phases 6–7):** auth screens and the new nav modules (reports, marketing, pre-sales, comments, contact requests, driver ratings, returns/payments/holidays, system logs/pages). Each gets its own detailed plan once its Figma screens exist.

**Out of scope:** storefront, customer app, driver mobile app, public API, mobile dashboard.

---

## Assumptions to Confirm Before Phase 3

These are the defaults the plan implements. Change them now if wrong — later changes touch migrations, services and dashboard props.

1. **Order statuses:** `pending`, `confirmed`, `assigned`, `out_for_delivery`, `delivered`, `cancelled`, `returned` — exactly the Figma donut.
2. **Payment values:** `unpaid`, `cash_on_delivery`, `online_paid`, `refunded` — exactly the Figma table.
3. **Revenue** = sum of `orders.total` for orders in range whose status is not `cancelled` or `returned` (gross order value).
4. **Cash on hand** = delivered cash-on-delivery orders whose `cash_collected_at` is null.
5. **Driver presence** = `users.is_online` + `users.last_seen_at`, written by the driver app (out of scope). The admin UI is read-only.
6. **Orders have no hard delete.** Cancel is a status change (`view_order`, `add_order`, `edit_order` only — the seeder has no `delete_order`).
7. **Low stock** = active product where `stock_quantity <= min_quantity` or `stock_status = 1` (out of stock).
8. **Auth screens stay Blade** until Figma provides them; the React dashboard starts after login.

---

## Review Focus

The five failure modes most likely to bite a real user, and where their tests live:

1. **Permission leakage** — a nav item or action is visible/usable without its seeded permission. Tested in Tasks 2.2, 3.5, 4.3, 5.x (403 per page).
2. **Timezone/currency boundary** — “Today” uses UTC or the wrong day, and SAR/percent values are wrong. Tested in Task 4.1.
3. **Empty data** — a new store with zero orders divides by zero in the donut, renders `NaN%`, or shows a broken chart. Tested in Tasks 4.5–4.7.
4. **N+1 / dashboard latency** — ten sections trigger hundreds of queries. Tested in Task 4.2 with a query-count ceiling.
5. **RTL/i18n overflow** — Arabic labels clip the sidebar, tables or KPI cards. Tested in Tasks 2.5 and 5.x (manual 360/1440 checks + `dir` assertion).

---

## File Structure

### Server (new/changed)

```
app/
├── Enums/OrderStatus.php, PaymentStatus.php, ReturnStatus.php
├── Models/Order.php, OrderItem.php, ReturnRequest.php
├── Interfaces/OrderRepositoryInterface.php, DashboardRepositoryInterface.php
├── Repositories/OrderRepository.php, DashboardRepository.php
├── Services/OrderService.php, DashboardService.php
├── Http/Requests/Order/{IndexRequest,StoreRequest,UpdateRequest}.php
├── Http/Requests/Dashboard/SummaryRequest.php
├── Http/Controllers/Dashboard/OrderController.php, DashboardController.php
├── Http/Middleware/HandleInertiaRequests.php
database/migrations/*_create_orders_table.php
database/migrations/*_create_order_items_table.php
database/migrations/*_create_return_requests_table.php
database/migrations/*_add_presence_and_cash_columns.php
database/factories/OrderFactory.php, OrderItemFactory.php, ReturnRequestFactory.php
tests/Feature/Dashboard/{DashboardTest,OrderTest,InertiaSharedPropsTest}.php
resources/views/dashboard-react.blade.php
```

### Client (new)

```
resources/js/dashboard/
├── app.tsx
├── layouts/DashboardLayout.tsx
├── layouts/parts/{Sidebar,Header,UserMenu,LanguageMenu,FlashToasts}.tsx
├── layouts/nav.ts
├── pages/
│   ├── Dashboard/Index.tsx, Dashboard/Preview.tsx
│   ├── Orders/{Index,Create,Edit,Show}.tsx
│   ├── Products/{Index,Create,Edit,Show}.tsx
│   ├── Categories/{Index,Create,Edit,Show}.tsx
│   ├── Attributes/{Index,Create,Edit,Show}.tsx
│   ├── AttributeValues/{Index,Create,Edit}.tsx
│   ├── Units/{Index,Create,Edit}.tsx
│   ├── Stores/{Index,Create,Edit}.tsx
│   ├── Timeslots/{Index,Create,Edit}.tsx
│   ├── Cities/Index.tsx
│   ├── Zones/{Index,Create,Edit}.tsx
│   ├── Customers/{Index,Create,Edit,Show}.tsx
│   ├── Addresses/{Index,Create,Edit,Show}.tsx
│   ├── Drivers/{Index,Create,Edit,Show}.tsx
│   ├── Users/{Index,Create,Edit,Show}.tsx
│   ├── Roles/{Index,Create,Edit,Show}.tsx
│   ├── Settings/Index.tsx
├── components/ui/…                    # primitives, table, form, charts
├── components/dashboard/…             # KPI, charts, tables, panels
├── components/orders/…                # OrderTable, OrderForm, OrderStatusBadge
├── hooks/{usePermissions,useFlash,useTableQuery,useDateRange}.ts
├── lib/{cn,format,http}.ts
├── types/{inertia.d.ts,models.ts,pagination.ts,dashboard.ts}
└── lang/{en,ar}.json
resources/css/dashboard.css
```

### Config/tooling

```
vite.config.js · tailwind.config.js · tsconfig.json · .eslintrc.cjs · .prettierrc
vitest.config.ts · tests/js/setup.ts · package.json
```

---

## Phase Map

| Phase | Deliverable | Size | Depends on |
|---|---|---|---|
| 0 | Foundation + local walking skeleton | M | — |
| 1 | Design tokens + component library | M | 0 |
| 2 | App shell (sidebar, header, toasts, RTL) | M | 1 |
| 3 | Orders backend + Orders UI (new domain) | L | 2 |
| 4 | Analytics dashboard matching Figma, real data | L | 3 |
| 5 | Migrate 14 existing Blade domains | L | 2, 4 |
| 6 | Auth screens (gated on design) | S | 2 |
| 7 | New nav modules (gated on design + spec) | XL | 4, 5 |
| 8 | Hardening, cutover, remove Blade | M | 5, 6 |

**First shippable slice:** Phase 0 → 1 → 2 → 3 → 4. After Task 4.10 the `/admin` route is a working React dashboard backed by real orders, and the old Blade dashboard is removed.

---

## Phase 0 — Foundation (walking skeleton)

Exit criteria: `npm run build` passes, a local-only Inertia page renders under the admin guard, shared props are asserted, and all verification scripts exist.

### Task 0.1 — Install and lock the stack

**Files:** `composer.json`, `package.json`, `composer.lock`, `package-lock.json`
**Interfaces:** none

- [ ] **Test:** `composer validate --strict` passes and `npm ls --depth=0` reports no invalid peers.
- [ ] **Install PHP:** `composer require inertiajs/inertia-laravel:^2.0 tightenco/ziggy:^2.0` — stop if Composer tries to upgrade Laravel or PHP; the lock may add only these packages and their dependencies.
- [ ] **Install JS:** `npm install @inertiajs/react@^2.0 react@^18.3.1 react-dom@^18.3.1`; `npm install -D typescript@^5.4 @types/react@^18 @types/react-dom@^18 @vitejs/plugin-react@^4.7`.
- [ ] **Verify:** `composer validate --strict`, `npm ls --depth=0`, `npm run build`.
- [ ] **Commit:** `build: add Inertia, React and TypeScript to the dashboard stack`.

**Done when:** both lockfiles are committed, no existing package version changed, and the current Blade build still passes.

### Task 0.2 — Vite/TypeScript entry and Inertia root view

**Files:** `vite.config.js`, `tsconfig.json`, `tailwind.config.js`, `resources/css/dashboard.css`, `resources/js/dashboard/app.tsx`, `resources/views/dashboard-react.blade.php`, `package.json`
**Interfaces:** `resolvePage(name: string): Promise<{ default: ComponentType }>`; alias `@/* → resources/js/dashboard/*`

- [ ] **Test:** `npm run build` fails before the entry exists (missing `resources/js/dashboard/app.tsx`).
- [ ] **Implement:** add the `react()` plugin and the second Vite input `resources/js/dashboard/app.tsx`; add the `@` alias; create `tsconfig.json` with `strict`, `jsx: "react-jsx"`, `paths: { "@/*": ["./resources/js/dashboard/*"] }`; create `dashboard.css` importing the Tailwind layers; extend the Tailwind `content` with `./resources/js/**/*.{ts,tsx}`.
- [ ] **Implement:** `createInertiaApp` with `import.meta.glob('./pages/**/*.tsx')` (lazy, no eager glob), `title: (title) => title ? \`${title} · Hilwa\` : 'Hilwa'`, and a progress bar.
- [ ] **Implement:** root view `dashboard-react.blade.php` with `lang`/`dir` from the locale, `@routes`, `@viteReactRefresh`, `@vite(['resources/js/dashboard/app.tsx'])`, `@inertiaHead`, `@inertia`.
- [ ] **Verify:** `npm run build` passes and the emitted manifest contains `dashboard/app.tsx`.
- [ ] **Commit:** `build: add Vite React entry and Inertia root view`.

**Done when:** the build emits the dashboard chunk and the root view renders `@inertia` without Blade layout inheritance.

### Task 0.3 — HandleInertiaRequests with admin-guard shared props

**Files:** `app/Http/Middleware/HandleInertiaRequests.php`, `app/Http/Kernel.php`, `tests/Feature/Dashboard/InertiaSharedPropsTest.php`
**Interfaces:** shared props `auth.admin`, `auth.permissions`, `locale`, `locales`, `flash`, `appName`, `currency`, `timezone`

- [ ] **Test:** create `InertiaSharedPropsTest::test_shared_props_are_whitelisted` — acting as an admin, GET the preview route, assert `component('Dashboard/Preview')`, `where('auth.admin.id', $admin->id)`, `missing('auth.admin.password')`, `has('auth.permissions')`, `where('locale', 'en')`, `has('flash')`, and that `locales.en` / `locales.ar` are URLs.
- [ ] **Run:** `php artisan test --filter=InertiaSharedPropsTest` → FAIL.
- [ ] **Implement:** generate the middleware, append it to the `web` group in `App\Http\Kernel`, and share:
  - `auth.admin` from `auth('admin')->user()` with only `id, first_name, last_name, email, image` — the `Admin` model has no `name`; the UI composes the display name. Add the first role name (`roles->pluck('name')->first()`) for the sidebar subtitle;
  - `auth.permissions` from `getAllPermissions()->pluck('name')`;
  - `locale` = `app()->getLocale()`, `locales` = `[en => switch URL, ar => switch URL]` using `LaravelLocalization::getLocalizedURL()`;
  - `flash` = `success` (first of `add-success`, `edit-success`, `delete-success`) and `error`;
  - `appName`, `currency` = `SAR`, `timezone` = `Asia/Riyadh`.
  Use lazy closures. Never share the whole model.
- [ ] **Run:** `php artisan test --filter=InertiaSharedPropsTest` → PASS.
- [ ] **Commit:** `feat(dashboard): share whitelisted admin props through Inertia`.

**Done when:** the test proves no guarded fields leak and the middleware resolves the `admin` guard, not the default guard.

### Task 0.4 — Local-only preview route and walking skeleton

**Files:** `routes/admin.php`, `resources/js/dashboard/pages/Dashboard/Preview.tsx`, `tests/Feature/Dashboard/InertiaPreviewTest.php`
**Interfaces:** route `dashboard.preview` → `Inertia::render('Dashboard/Preview')`

- [ ] **Test:** `InertiaPreviewTest::test_preview_renders_inertia_page` — acting as an admin, GET `route('dashboard.preview')`, assert component `Dashboard/Preview` and a `message` prop.
- [ ] **Run:** `php artisan test --filter=InertiaPreviewTest` → FAIL (404).
- [ ] **Implement:** add the route inside the existing `auth:admin` group, guarded by `app()->environment('local')`; create a minimal typed page that renders the message.
- [ ] **Verify:** `php artisan test --filter=InertiaPreviewTest`, then `npm run dev` + visit `/admin/preview` at 1440 px and confirm no console errors.
- [ ] **Commit:** `feat(dashboard): add local-only Inertia preview route`.

**Done when:** the full request → Inertia → React path works and the route cannot exist outside `local`.

### Task 0.5 — Lint, format, typecheck and test scripts

**Files:** `.eslintrc.cjs`, `.prettierrc`, `vitest.config.ts`, `tests/js/setup.ts`, `package.json`, `.harness/project.json`
**Interfaces:** npm scripts `typecheck`, `lint`, `format:check`, `test`

- [ ] **Install:** `eslint@^8.57`, `@typescript-eslint/{parser,eslint-plugin}@^6`, `eslint-plugin-{react,react-hooks,jsx-a11y}@^7/^4/^6`, `prettier@^3`, `vitest@0.34.6`, `@testing-library/react@^14`, `@testing-library/jest-dom@^6`, `jsdom@^22`.
- [ ] **Implement:** ESLint extends `eslint:recommended`, `plugin:@typescript-eslint/recommended`, `plugin:react-hooks/recommended`, `plugin:jsx-a11y/recommended`; Prettier single quotes, trailing commas, 100 columns; Vitest `environment: 'jsdom'`, setup imports `@testing-library/jest-dom`.
- [ ] **Implement scripts:** `typecheck: tsc --noEmit`, `lint: eslint resources/js/dashboard --ext .ts,.tsx`, `format:check: prettier --check resources/js/dashboard`, `test: vitest run`.
- [ ] **Verify:** `npm run typecheck`, `npm run lint`, `npx vitest run --passWithNoTests`, `npm run build`; update the harness commands to match.
- [ ] **Commit:** `chore(dashboard): add lint, format, typecheck and Vitest tooling`.

**Done when:** all four scripts are wired and the harness records them.

---

## Phase 1 — Design system from Figma

Exit criteria: tokens exist as CSS variables/Tailwind theme; primitives cover button, form, overlay, table, badge and chart needs; a preview gallery renders them at 1440 and 360; keyboard and contrast checks pass.

### Task 1.1 — Extract and map Figma tokens

**Files:** `docs/design-tokens.md`, `resources/css/dashboard.css`, `tailwind.config.js`
**Interfaces:** CSS variables `--background`, `--surface`, `--surface-muted`, `--border`, `--foreground`, `--muted-foreground`, `--primary`, `--primary-foreground`, `--accent`, `--success`, `--warning`, `--danger`, `--ring`, `--chart-1…6`

- [ ] **Extract:** read the Figma frame `2:43` with `get_design_context` (load the design-to-code guidance first) and record exact colors, font family/sizes/weights, spacing, radii, shadows and chart palette in `docs/design-tokens.md`. Reference values from the screenshot: deep teal primary, off-white app background, white cards, 12 px card radius, 1 px light border.
- [ ] **Implement:** declare the tokens in `dashboard.css` under `:root`; map them in `tailwind.config.js` as semantic colors (`surface`, `border`, `muted`, `primary`, …), font family, borderRadius and boxShadow. Do not leave raw hex in components.
- [ ] **Verify:** `npm run build`; preview page background/card/text match the Figma screenshot visually; contrast check for body text and primary button.
- [ ] **Commit:** `feat(dashboard): add Figma design tokens`.

**Done when:** every color in the shell/dashboard can be expressed with a semantic class and the token document names its Figma source.

### Task 1.2 — Core primitives

**Files:** `resources/js/dashboard/lib/cn.ts`, `components/ui/{button,icon-button,input,label,field-error,textarea,select,checkbox,switch,badge,card,avatar}.tsx`, colocated `*.test.tsx`
**Interfaces:** `ButtonProps { variant: 'primary'|'secondary'|'outline'|'ghost'|'danger'; size: 'sm'|'md'|'lg'|'icon'; asChild?: boolean }`; `BadgeProps { tone: 'neutral'|'success'|'warning'|'danger'|'info' }`

- [ ] **Install:** `clsx`, `tailwind-merge`, `class-variance-authority`, `@radix-ui/react-slot`, `@radix-ui/react-label`, `@radix-ui/react-select`, `@radix-ui/react-checkbox`, `@radix-ui/react-switch`, `@radix-ui/react-avatar`.
- [ ] **Test:** `button.test.tsx` — variant classes, disabled blocks clicks, `asChild` renders a link; `field.test.tsx` — error text is associated with the input through `aria-describedby` and `aria-invalid`.
- [ ] **Run:** `npm run test -- button.test.tsx field.test.tsx` → FAIL.
- [ ] **Implement:** the primitives with forwarded refs and typed props; `cn()` = `twMerge(clsx(...))`; `IconButton` requires `aria-label`.
- [ ] **Run:** tests → PASS; `npm run typecheck`, `npm run lint`.
- [ ] **Commit:** `feat(dashboard): add core UI primitives`.

**Done when:** primitives render from props only, have no Inertia imports, and keyboard/focus states are visible.

### Task 1.3 — Overlay primitives

**Files:** `components/ui/{dialog,dropdown-menu,tooltip,toast,confirm-dialog}.tsx` + tests
**Interfaces:** `ConfirmDialog { open, title, description, confirmLabel, cancelLabel, destructive?, onConfirm, onOpenChange }`

- [ ] **Install:** `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-tooltip`, `@radix-ui/react-toast`.
- [ ] **Test:** `dialog.test.tsx` — Escape closes, focus is trapped then returned, `aria-modal` present; `confirm-dialog.test.tsx` — destructive confirm calls `onConfirm` once.
- [ ] **Run:** tests → FAIL.
- [ ] **Implement:** accessible wrappers with consistent padding/radius; toast viewport top-end with `role="status"`/`aria-live`.
- [ ] **Run:** tests → PASS; typecheck/lint.
- [ ] **Commit:** `feat(dashboard): add accessible overlays`.

**Done when:** no page needs `window.confirm`, `alert`, or a custom focus trap.

### Task 1.4 — Data display and table state

**Files:** `components/ui/{table,pagination,empty-state,skeleton,tabs,status-pill}.tsx`, `components/ui/date-range-menu.tsx`, `hooks/useTableQuery.ts`, tests
**Interfaces:** `useTableQuery(): { params: Record<string,string>; setParam(key, value?); setParams(partial); reset() }`; `StatusPill { status: OrderStatus|PaymentStatus }`

- [ ] **Test:** `use-table-query.test.tsx` — setting a filter resets `page` to 1, keeps other params, and calls `router.get` with `preserveState`, `preserveScroll`, `replace`; `status-pill.test.tsx` — all seven order statuses and four payment values render a translated label, unknown values fall back to the raw value.
- [ ] **Run:** tests → FAIL.
- [ ] **Implement:** the table shell (horizontal scroll, sticky header), pagination from Laravel links, `EmptyState`, skeleton rows, and the query hook.
- [ ] **Run:** tests → PASS; typecheck/lint.
- [ ] **Commit:** `feat(dashboard): add table, pagination and filter-state primitives`.

**Done when:** list pages can be built without duplicating query-string logic.

### Task 1.5 — Chart layer

**Files:** `components/ui/chart/{chart-container,chart-tooltip,chart-legend}.tsx`, `package.json`, `AGENTS.md`
**Interfaces:** `ChartContainer { height: number; children: ReactNode }`; `formatChartValue(value: number, kind: 'currency'|'count'): string`

- [ ] **Install:** `recharts@^2.12` (React 18 compatible); add it to the AGENTS.md §11.1 stack table.
- [ ] **Test:** `chart-tooltip.test.tsx` — currency value renders `12,480 SAR`, count renders `156`, and `0` renders `0` (not empty).
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** responsive wrappers, shared axis/grid/tooltip styles fed by CSS variables, and a `ResizeObserver` mock in `tests/js/setup.ts`.
- [ ] **Run:** test → PASS; typecheck/lint/build.
- [ ] **Commit:** `feat(dashboard): add chart primitives`.

**Done when:** chart colors come from the token palette and the wrapper has a fixed height (no layout shift).

### Task 1.6 — Preview gallery and design-system QA

**Files:** `pages/Dashboard/Preview.tsx` (replace placeholder)
**Interfaces:** none

- [ ] **Implement:** gallery sections for buttons, inputs, badges, overlays, table, empty/skeleton states and a sample chart; every string through `t()`.
- [ ] **Verify:** 1440 and 360 screenshots; keyboard tab pass; no horizontal overflow; `npm run build`.
- [ ] **Commit:** `feat(dashboard): build the component preview gallery`.

**Done when:** every primitive is visually reviewable without touching a real page.

---

## Phase 2 — App shell

Exit criteria: the Figma sidebar/header render at 1440 and 360, active nav follows the URL, permission-gated items hide, language switching works, and flash messages appear as toasts.

### Task 2.1 — Persistent dashboard layout

**Files:** `layouts/DashboardLayout.tsx`, `pages/Dashboard/Preview.tsx`
**Interfaces:** `DashboardLayout { children: ReactNode }`; localStorage key `hilwa.dashboard.sidebar`

- [ ] **Test:** `dashboard-layout.test.tsx` — renders children, toggles the sidebar, persists the collapsed value, restores it on remount.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** sidebar + header grid matching the Figma (232 px expanded, icon rail collapsed), mobile drawer under `lg`, scrollable main area; assign as a persistent layout to dashboard pages.
- [ ] **Run:** test → PASS; visual check 1440/360.
- [ ] **Commit:** `feat(dashboard): add persistent app shell`.

### Task 2.2 — Navigation config with permissions

**Files:** `layouts/nav.ts`, `layouts/parts/Sidebar.tsx`, `hooks/usePermissions.ts`, tests
**Interfaces:** `NavItem { labelKey: string; route?: string; icon: LucideIcon; permission?: string; enabled: boolean; children?: NavItem[] }`; `can(permission?: string): boolean`

- [ ] **Test:** `nav.test.tsx` — items with a missing permission are absent; disabled (`enabled: false`) items are absent; the active item follows `usePage().url`; child groups expand/collapse.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** the Figma groups: Dashboards (single Analytics dashboard), Orders, Customers, Drivers, Reports (children), Contact Request, Driver Rating, Categories, Products, Attribute, Comments, Pre Sales, Marketing (children), Definitions (Users, Roles, Timeslots, Units, Stores, Location Management), System (Settings, Logs, Pages), Others (Payment Services, Return Products, Holidays). Mark unbuilt routes `enabled: false`; **Dashboard 1/2 is a Figma placeholder — build one dashboard only.** Use the seeded permission for each item (`view_product`, `view_customer`, `view_contact-request` — hyphen included); Driver Rating, Payment Services and System Pages have **no seeded permission**, so they stay `enabled: false` until Phase 7 adds one.
- [ ] **Run:** test → PASS; typecheck/lint.
- [ ] **Commit:** `feat(dashboard): add permission-aware navigation`.

**Done when:** no nav item links to a missing route and each built item carries its seeded permission.

### Task 2.3 — Header, language menu and user menu

**Files:** `layouts/parts/{Header,LanguageMenu,UserMenu}.tsx`, tests
**Interfaces:** `locales: Record<'en'|'ar', string>` shared prop; `admin` shared prop

- [ ] **Test:** `header.test.tsx` — workspace/live label render; language menu links to the shared locale URLs; user menu shows the admin name and posts logout through `router.post(route('admin.logout'))`; messages/fullscreen controls have labels.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** match the Figma header: collapse control, “Workspace”, live dot, messages badge, `EN` language menu, fullscreen, avatar menu. Fullscreen uses the browser API with a graceful no-op.
- [ ] **Run:** test → PASS; typecheck/lint.
- [ ] **Commit:** `feat(dashboard): add header, language and user menus`.

### Task 2.4 — Flash toasts and error handling

**Files:** `hooks/useFlash.ts`, `layouts/parts/FlashToasts.tsx`, `pages/Errors/{403,404,500}.tsx`, `app.tsx`
**Interfaces:** `useFlash(): void` reads `flash.success`/`flash.error` and raises a toast once per page visit

- [ ] **Test:** `use-flash.test.tsx` — a success flash raises one toast; an error flash raises one error toast; re-rendering with the same flash does not duplicate it.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** toast mapping from the existing flash keys; Inertia error modal for 403/404/500 with a link back to the dashboard; React error boundary with a reload action.
- [ ] **Run:** test → PASS; typecheck/lint.
- [ ] **Commit:** `feat(dashboard): show flash messages and Inertia errors`.

### Task 2.5 — RTL and locale QA

**Files:** `resources/views/dashboard-react.blade.php`, shell components, `lang/{en,ar}.json`
**Interfaces:** root `dir` = `rtl` when locale is `ar`

- [ ] **Test:** `shell-rtl.test.tsx` — with `locale: 'ar'`, the shell renders logical classes (`ms-*`, `me-*`, `text-start`) and translated labels; no `ml-*`/`mr-*` in shell files (grep assertion).
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** fix directional spacing/icons, translate the shell keys in both JSON files, verify the language switch round-trips.
- [ ] **Verify:** 1440 and 360 screenshots in en + ar; keyboard pass; `npm run build`.
- [ ] **Commit:** `feat(dashboard): support Arabic RTL in the shell`.

**Done when:** the sidebar, header and menus are usable in both directions without clipped labels.

---

## Phase 3 — Orders domain and Orders UI

Why this phase exists: the Figma dashboard's KPIs, revenue chart, status donut, latest orders, alerts, driver snapshot and cash card all need an Orders data source. **No Orders model/table exists today** — this is new backend work, built with the project's service/repository rules.

Exit criteria: order lifecycle works end-to-end, permissions and validation are enforced, demo data seeds, and Orders index/create/edit/show pages work in React.

### Task 3.1 — Enums and migrations

**Files:** `app/Enums/{OrderStatus,PaymentStatus,ReturnStatus}.php`, `database/migrations/*_create_orders_table.php`, `*_create_order_items_table.php`, `*_create_return_requests_table.php`, `*_add_presence_and_cash_columns.php`
**Interfaces:** `OrderStatus::Pending->value === 'pending'` … `Returned`; `PaymentStatus::{Unpaid,CashOnDelivery,OnlinePaid,Refunded}`; `ReturnStatus::{Pending,Approved,Rejected,Completed}`

- [ ] **Test:** `tests/Feature/Dashboard/OrderSchemaTest.php` — after `migrate:fresh`, assert the tables/columns/indexes exist and the enum values are exactly the seven/two/four above.
- [ ] **Run:** `php artisan test --filter=OrderSchemaTest` → FAIL.
- [ ] **Implement:** string-backed PHP enums; `orders` (`order_number` unique, `customer_id`, `driver_id` nullable, status, payment_status, `subtotal`, `delivery_fee`, `discount_total`, `total` as `decimal(12,2)`, `placed_at`, `delivered_at` nullable, `cash_collected_at` nullable, `notes`, timestamps); `order_items` (order_id cascade, product_id nullable, product_name, sku, unit_price, quantity, line_total); `return_requests` (order_id, reason, status, requested_at, resolved_at). Add indexes on `(status, placed_at)`, `(driver_id, status)`, `order_items.order_id`, `order_items.product_id`, `return_requests.status`. Add `users.is_online` (default false) and `users.last_seen_at`. **Foreign keys:** `customer_id` and `driver_id` reference `users.id` (customers and drivers are `users` rows selected by `type`), `order_items.product_id` references `products.id` with `nullOnDelete`.
- [ ] **Run:** test → PASS; `php artisan migrate:status`.
- [ ] **Commit:** `feat(orders): add order, item, return and driver-presence schema`.

**Done when:** migrations are reversible and MySQL-safe (no enum integer fixtures).

### Task 3.2 — Models and factories

**Files:** `app/Models/{Order,OrderItem,ReturnRequest}.php`, `database/factories/{OrderFactory,OrderItemFactory,ReturnRequestFactory}.php`
**Interfaces:** `Order::customer()`, `driver()`, `items()`, `returns()`; casts `status → OrderStatus`, `payment_status → PaymentStatus`, money `decimal:2`, dates `immutable_datetime`

- [ ] **Test:** `OrderModelTest` — a factory order has a customer, driver, two items, correct casts and a computed `items_total`; `OrderItem` belongs to an order and a nullable product.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** fillables, casts, relations; factory states for every status and payment value; item factory snapshots name/sku/price.
- [ ] **Run:** test → PASS.
- [ ] **Commit:** `feat(orders): add models and factories`.

### Task 3.3 — Repositories, interfaces and bindings

**Files:** `app/Interfaces/OrderRepositoryInterface.php`, `app/Repositories/OrderRepository.php`, `app/Providers/AppServiceProvider.php`, tests
**Interfaces:** `paginate(array $filters): LengthAwarePaginator`; `find(int $id): Order`; `create(array $data): Order`; `update(int $id, array $data): Order`; `dashboardSummary(CarbonImmutable $from, CarbonImmutable $to): array`

- [ ] **Test:** `OrderRepositoryTest` — filters by status/payment/date/driver/search; eager-loads customer, driver and items; `dashboardSummary` returns the expected aggregate keys.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** pure Eloquent data access, arrays/ids only, no `Request`; bind the interface in `AppServiceProvider`.
- [ ] **Run:** test → PASS.
- [ ] **Commit:** `feat(orders): add order repository and bindings`.

### Task 3.4 — OrderService lifecycle

**Files:** `app/Services/OrderService.php`, tests
**Interfaces:** `create(array $data): Order`; `update(int $id, array $data): Order`; `assignDriver(int $id, ?int $driverId): Order`; `changeStatus(int $id, OrderStatus $status): Order`; `cancel(int $id): Order`; `paginate(array $filters)`, `find(int $id)`, `customers()`, `drivers()`

- [ ] **Test:** `OrderServiceTest` — totals are recalculated from items (`subtotal + delivery_fee - discount_total`), order number is unique and formatted `ORD-#####`, items are replaced inside a transaction, invalid transitions throw, a failed item write rolls back the order, and every method logs + rethrows a repository failure.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** `DB::transaction` for create/update; generate `order_number` from the inserted id (`ORD-` + zero-padded `10000 + id`); set `placed_at` on create; status transitions: `pending→confirmed|cancelled`, `confirmed→assigned|cancelled`, `assigned→out_for_delivery|cancelled`, `out_for_delivery→delivered|returned`, terminal states require no transition; `delivered_at` set on delivery; cancel is allowed before delivery. Wrap every public method in try/catch → `Log::error` → rethrow.
- [ ] **Run:** test → PASS.
- [ ] **Commit:** `feat(orders): add order lifecycle service`.

### Task 3.5 — Requests, controller, routes and permissions

**Files:** `app/Http/Requests/Order/{IndexRequest,StoreRequest,UpdateRequest}.php`, `app/Http/Controllers/Dashboard/OrderController.php`, `routes/admin.php`, tests
**Interfaces:** routes `orders.index/create/store/show/edit/update` (no `destroy`); permissions `view_order`, `add_order`, `edit_order`

- [ ] **Test:** `OrderHttpTest` — index renders `Orders/Index` with a paginated `orders` prop; create/store/update redirect with `add-success`/`edit-success`; validation returns session errors; a user without `view_order` gets 403; totals cannot be posted by the client (server recalculates); `driver_id` must be a driver.
- [ ] **Run:** `php artisan test --filter=OrderHttpTest` → FAIL.
- [ ] **Implement:** FormRequests with money/quantity/status rules and `withValidator` for item totals; tiny controller actions calling one service method with `validated()`; routes inside the `auth:admin` group with the existing permission middleware style; pass only `customers()` and `drivers()` lookup arrays to forms.
- [ ] **Run:** test → PASS; `php artisan route:list --path=admin/orders`.
- [ ] **Commit:** `feat(orders): add order endpoints with validation and permissions`.

### Task 3.6 — Returns, presence and cash fields

**Files:** `app/Services/{ReturnService,DriverPresenceService}.php` (or methods on `OrderService`), `app/Repositories/ReturnRequestRepository.php`, tests
**Interfaces:** `pendingReturnsCount(): int`; `snapshot(): array{online:int,on_delivery:int,offline:int,total:int}`; `cashOnHand(): array{amount:float,currency:string}`

- [ ] **Test:** `DashboardDataTest` — pending returns count only `pending`; snapshot counts online drivers, drivers with an `out_for_delivery` order, and offline as the remainder; cash on hand sums delivered COD orders with `cash_collected_at = null`.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** repository/service methods, no dashboard query logic in controllers.
- [ ] **Run:** test → PASS.
- [ ] **Commit:** `feat(orders): add returns, driver snapshot and cash-on-hand data`.

### Task 3.7 — Demo seeders

**Files:** `database/factories/*`, `database/seeders/OrderSeeder.php`, `database/seeders/ReturnRequestSeeder.php`
**Interfaces:** deterministic demo data for local/staging only

- [ ] **Implement:** 6 latest orders matching the Figma names/statuses, 24 hourly buckets for today, 30 days of history for top-selling, 9 low-stock products, 7 unassigned orders, 3 pending returns, 4 expiring discounts, 12 online drivers / 23 active deliveries / 86 total drivers.
- [ ] **Verify:** run the seeders on a local MySQL database; dashboard queries return non-zero values; no seeder runs automatically in production.
- [ ] **Commit:** `test(orders): add deterministic dashboard demo data`.

### Task 3.8 — Orders index page

**Files:** `pages/Orders/Index.tsx`, `components/orders/{OrderTable,OrderFilters,OrderStatusBadge}.tsx`, types, `layouts/nav.ts`
**Interfaces:** props `{ orders: Paginated<OrderSummary>; filters: OrderFilters; statuses: string[] }`

- [ ] **Test:** `orders-index.test.tsx` — renders rows, status/payment pills, empty state; changing a filter calls `router.get` with the expected params; `assertInertia` feature test asserts component and paginated prop.
- [ ] **Run:** tests → FAIL.
- [ ] **Implement:** table columns Order #, Customer, Total, Payment, Status, Driver, Placed At, Action; server-side filters; “View” link; enable the Orders nav item.
- [ ] **Run:** tests → PASS; visual 1440/360.
- [ ] **Commit:** `feat(orders): add orders index page`.

### Task 3.9 — Order create/edit form

**Files:** `pages/Orders/{Create,Edit}.tsx`, `components/orders/OrderForm.tsx`, tests
**Interfaces:** `OrderFormData { customer_id, driver_id, payment_status, delivery_fee, discount_total, notes, items: { product_id, quantity, unit_price }[] }`

- [ ] **Test:** `order-form.test.tsx` — add/remove line items, quantity changes recalculate the displayed totals, submit is disabled while processing, server errors map to fields; feature tests for store/update.
- [ ] **Run:** tests → FAIL.
- [ ] **Implement:** `useForm` with `transform()` (never post totals), customer/driver selects from props, product searchable select, item repeater, totals summary, notes; `forceFormData` only if a file field is added later.
- [ ] **Run:** tests → PASS.
- [ ] **Commit:** `feat(orders): add create and edit order forms`.

### Task 3.10 — Order detail and status actions

**Files:** `pages/Orders/Show.tsx`, `components/orders/{OrderSummary,OrderItemsTable,OrderActions}.tsx`, tests
**Interfaces:** `OrderDetail` props; actions post to `orders.update` or a dedicated status route

- [ ] **Test:** `order-actions.test.tsx` + feature test — assign/change/cancel actions are permission-gated, invalid transitions show the server error, and the page updates after redirect.
- [ ] **Run:** tests → FAIL.
- [ ] **Implement:** summary cards, items table, customer/driver blocks, status dropdown limited to allowed transitions, cancel dialog.
- [ ] **Run:** tests → PASS; visual QA.
- [ ] **Commit:** `feat(orders): add order detail and status actions`.

**Phase 3 exit check:** `php artisan test --filter='Order|DashboardData'`, `npm run test`, `npm run build`, manual create → assign → deliver → dashboard data updates.

---

## Phase 4 — Analytics dashboard (Figma frame `2:43`)

Exit criteria: `/admin` renders the full Figma dashboard with real data, all sections have empty states, the query-count ceiling holds, and the Blade dashboard is gone.

### Task 4.1 — Dashboard filter and service contract

**Files:** `app/Http/Requests/Dashboard/SummaryRequest.php`, `app/Services/DashboardService.php`, `types/dashboard.ts`
**Interfaces:** `DashboardService::summary(array $filters): array` with exactly: `filters`, `kpis`, `revenueSeries`, `statusCounts`, `latestOrders`, `lowStock`, `topSelling`, `alerts`, `driverSnapshot`, `cashOnHand`, `lastUpdatedAt`

- [ ] **Test:** `DashboardServiceTest` — `range=today` boundaries are `00:00:00–23:59:59 Asia/Riyadh` converted to the app timezone (test 23:59 and 00:01); `7d`/`30d`/`custom` are inclusive; invalid ranges/from/to return validation errors; revenue excludes cancelled/returned; every KPI/percent has a zero-safe value.
- [ ] **Run:** `php artisan test --filter=DashboardServiceTest` → FAIL.
- [ ] **Implement:** FormRequest rules `range in today,7d,30d,custom`, `from/to required_if custom, date, before_or_equal today`; service wraps everything in try/catch and delegates to `DashboardRepository`; return plain arrays/ints/floats only.
- [ ] **Run:** test → PASS.
- [ ] **Commit:** `feat(dashboard): add dashboard filter and summary service`.

### Task 4.2 — Dashboard aggregate queries

**Files:** `app/Repositories/DashboardRepository.php`, `app/Interfaces/DashboardRepositoryInterface.php`, tests
**Interfaces:** one method per section: `kpis`, `revenueSeries`, `statusCounts`, `latestOrders`, `lowStockProducts`, `topSellingProducts`, `alerts`, `driverSnapshot`, `cashOnHand`

- [ ] **Test:** `DashboardRepositoryTest` — seeded fixtures produce the Figma numbers (12,480 / 156 / 23 / 1,248 / 12 of 86 / 9); latest orders limit 6; low stock limit 5; top selling 5; all status counts sum to the range total; **query count ≤ 15** for the whole summary via `DB::listen`.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** aggregate queries with `selectRaw`/`groupBy`, eager-loaded relations, no N+1; revenue series buckets by hour for `today` and by day for `7d/30d`; fill missing buckets with zero; percentages computed with a zero guard.
- [ ] **Run:** test → PASS.
- [ ] **Commit:** `feat(dashboard): add aggregate dashboard queries`.

### Task 4.3 — Controller and route flip

**Files:** `app/Http/Controllers/Dashboard/DashboardController.php`, `routes/admin.php`, `tests/Feature/Dashboard/DashboardTest.php`, delete `resources/views/dashboard/dashboard.blade.php`
**Interfaces:** `GET /admin` (`dashboard`) → `Inertia::render('Dashboard/Index', DashboardService::summary(...))`

- [ ] **Test:** `DashboardTest` — acting as an admin, assert component `Dashboard/Index`, props `kpis`, `statusCounts`, `latestOrders`, `alerts`; assert 403 without `view_dashboard`; assert `range=today` is the default; assert the old `view('dashboard.dashboard')` test is replaced.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** controller action calls one service method; route action renamed `index` but route name/URL unchanged; delete the Blade dashboard only after the Inertia test passes.
- [ ] **Run:** test → PASS; `php artisan route:list --path=admin`.
- [ ] **Commit:** `feat(dashboard): render the analytics dashboard through Inertia`.

### Task 4.4 — KPI row

**Files:** `components/dashboard/{KpiCard,KpiGrid}.tsx`, `pages/Dashboard/Index.tsx`, tests
**Interfaces:** `KpiCard { labelKey, value, suffix?, icon, delta?, tone?, href? }`

- [ ] **Test:** `kpi-card.test.tsx` — positive/negative/zero delta formatting; currency uses `Intl.NumberFormat('en', { style:'currency', currency:'SAR', maximumFractionDigits:0 })`; an unknown value renders `—`, not `NaN`.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** six cards in the Figma order (Revenue Today, Orders Today, Active Deliveries, Customers, Drivers Online, Low Stock Products), 6-column desktop / 2-column mobile grid.
- [ ] **Run:** test → PASS.
- [ ] **Commit:** `feat(dashboard): add KPI cards`.

### Task 4.5 — Revenue & Orders chart

**Files:** `components/dashboard/RevenueOrdersChart.tsx`, tests
**Interfaces:** `revenueSeries: Array<{ bucket: string; revenue: number; orders: number }>`

- [ ] **Test:** `revenue-orders-chart.test.tsx` — renders one data point per bucket, currency/count tooltips, legend labels; an empty series renders the empty state and no chart axes.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** Recharts `ComposedChart` (bars for orders, line/area for revenue) with token colors, 300 px height, hourly/daily x-axis, `ResponsiveContainer`.
- [ ] **Run:** test → PASS.
- [ ] **Commit:** `feat(dashboard): add revenue and orders chart`.

### Task 4.6 — Orders by status donut

**Files:** `components/dashboard/OrderStatusDonut.tsx`, tests
**Interfaces:** `statusCounts: Record<OrderStatus, number>`; total and delivered percent derived in the component

- [ ] **Test:** `order-status-donut.test.tsx` — seven legend rows with counts; `delivered/total` percent to one decimal; **total = 0 → `0%`, no division by zero**; unknown statuses are ignored.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** Recharts `PieChart` with inner radius, status palette from tokens, center total, delivered caption.
- [ ] **Run:** test → PASS.
- [ ] **Commit:** `feat(dashboard): add orders-by-status donut`.

### Task 4.7 — Latest orders, low stock and top-selling tables

**Files:** `components/dashboard/{LatestOrdersTable,LowStockTable,TopSellingTable}.tsx`, tests
**Interfaces:** `latestOrders: OrderSummary[]`; `lowStock: ProductStock[]`; `topSelling: TopSellingProduct[]`

- [ ] **Test:** each table renders headers/rows from props, shows an empty state at zero rows, and links “View all” only when the target route is enabled; the latest-orders table scrolls horizontally instead of clipping.
- [ ] **Run:** tests → FAIL.
- [ ] **Implement:** three card+table sections matching Figma columns; `StatusPill` for order/payment/stock statuses; Figma copy keys.
- [ ] **Run:** tests → PASS.
- [ ] **Commit:** `feat(dashboard): add latest orders and stock tables`.

### Task 4.8 — Quick actions, alerts, driver snapshot, cash on hand

**Files:** `components/dashboard/{QuickActions,AlertsPanel,DriverSnapshot,CashOnHand}.tsx`, tests
**Interfaces:** actions gated by `add_order`, `add_product`, `add_category`, `add_customer`, `add_driver`; alerts `{unassignedOrders, lowStock, pendingReturns, expiringDiscounts}`

- [ ] **Test:** action links hidden without permission; alert counts render with zero hidden or `0` per Figma; driver snapshot sums to total; cash formats SAR.
- [ ] **Run:** tests → FAIL.
- [ ] **Implement:** the four Figma cards; alerts link to their owning pages only when enabled; driver snapshot uses the service data; cash shows the collection-report link when the report exists (otherwise non-clickable).
- [ ] **Run:** tests → PASS.
- [ ] **Commit:** `feat(dashboard): add actions, alerts and driver cards`.

### Task 4.9 — Page assembly, date range and refresh

**Files:** `pages/Dashboard/Index.tsx`, `components/dashboard/DashboardHeader.tsx`, `hooks/useDateRange.ts`, tests
**Interfaces:** `range: 'today'|'7d'|'30d'|'custom'`; Inertia poll every 60 s with `only: ['kpis','revenueSeries','statusCounts','latestOrders','alerts','driverSnapshot','cashOnHand','lastUpdatedAt']`

- [ ] **Test:** `dashboard-page.test.tsx` — heading/subtitle, date menu emits `router.get` with the range, last-updated text, and a skeleton state while reloading; `usePoll` is configured with the exact `only` list.
- [ ] **Run:** test → FAIL.
- [ ] **Implement:** Figma layout: heading + subtitle + date menu/date label, KPI row, revenue/status/actions row, latest/low-stock/alerts row, top-selling/snapshot/cash row; responsive stacking.
- [ ] **Run:** test → PASS; typecheck/lint/build.
- [ ] **Commit:** `feat(dashboard): assemble the analytics dashboard page`.

### Task 4.10 — Dashboard QA and visual parity

**Files:** `tests/Feature/Dashboard/DashboardTest.php`, `tests/Feature/Dashboard/DashboardEmptyStateTest.php`
**Interfaces:** none

- [ ] **Test:** empty-store fixtures render zeros/empty states without errors; every dashboard prop is present; permission denial is 403; query-count ceiling still holds.
- [ ] **Verify:** 1440 px screenshot next to Figma node `2:43`; 360 px mobile pass; keyboard pass; `npm run build`; `php artisan test --filter=Dashboard`.
- [ ] **Commit:** `test(dashboard): cover empty states and visual parity`.

**Phase 4 exit check:** the `/admin` route is React-only, the Blade dashboard view is deleted, and the dashboard shows real seeded values matching the Figma numbers.

---

## Phase 5 — Migrate the existing dashboard domains

**Recipe for every domain task:**

1. Read the current controller/service/repository/request and the Blade views/tests.
2. Add `assertInertia` feature tests for every page/action; keep the existing behavior tests.
3. Change actions to return `Inertia::render('…', $props)` with whitelisted arrays; keep routes, names, permissions, flash keys and validation.
4. Build pages from the Phase 1/2 primitives; use `useForm`, `useTableQuery`, `StatusPill`, `ConfirmDialog`.
5. Delete the Blade views only after tests + 1440/360 visual parity.
6. Commit one domain per PR.

### Task 5.1 — Shared list/form recipe and `DataTable`

**Files:** `hooks/useTableQuery.ts` (extend), `components/ui/data-table/*`, `components/ui/form/*`, `lib/format.ts`, `types/pagination.ts`, tests
**Interfaces:** `DataTable<T> { columns: Column<T>[]; rows: T[]; empty?: ReactNode; rowKey: (row:T)=>string }`; `formatDate`, `formatMoney`, `formatNumber`

- [ ] **Test:** generic table renders headers/cells, empty and loading states; `useTableQuery` preserves unknown params; date/money formatters use the shared locale/currency.
- [ ] **Run:** tests → FAIL; implement; tests → PASS.
- [ ] **Commit:** `feat(dashboard): add shared data-table and formatting recipe`.

### Task 5.2 — Products (largest domain)

**Files:** modify `app/Http/Controllers/Dashboard/ProductController.php`; create `pages/Products/{Index,Create,Edit,Show}.tsx`, `components/products/{ProductTable,ProductForm,ImageUploader,VariantEditor,DiscountEditor}.tsx`; delete the four `resources/views/dashboard/products/*.blade.php`; update `tests/Feature/Dashboard/ProductTest.php`
**Special cases:** images + old-image replacement, variants, discounts, attribute values, related products, restricted cities, translations (`name` JSON), stock status/quantity, filters.

- [ ] **Test:** every index/create/edit/show action asserts the Inertia component and key props; store/update still pass the existing validation and image/DB assertions.
- [ ] **Implement:** props only (`products`, `categories`, `units`, `attributes`, `cities`, lookups); forms via `useForm` + `forceFormData`; line-item editors use `useFieldArray`-style local arrays (no new form library).
- [ ] **Verify:** `php artisan test --filter=ProductTest`, `npm run test`, 1440/360 parity, delete Blade views.
- [ ] **Commit:** `refactor(products): move the dashboard to Inertia React`.

### Task 5.3 — Categories

**Files:** `CategoryController.php`; `pages/Categories/{Index,Create,Edit,Show,CreateChild}.tsx`; delete category Blade views; update `CategoryTest.php`
**Special cases:** tree indentation, child create route `categories.child.create`, translations, language lookup endpoint.

### Task 5.4 — Attributes and attribute values

**Files:** `AttributeController.php`, `AttributeValueController.php`; `pages/Attributes/*`, `pages/AttributeValues/*`; delete attribute Blade views; update tests
**Special cases:** values belong to an attribute, translations, value lookup endpoint. The attribute-values resource is registered as `values` in `routes/admin.php`, so its route names are `values.index/create/store/...` — keep them exactly.

### Task 5.5 — Units, stores and timeslots

**Files:** `UnitController.php`, `StoreController.php`, `TimeslotController.php`; `pages/{Units,Stores,Timeslots}/*`; delete their Blade views; update tests
**Special cases:** translation tabs/language endpoints; timeslot day rows and batch rollback behavior must stay identical.

### Task 5.6 — Cities and zones

**Files:** `CityController.php`, `ZoneController.php`; `pages/{Cities,Zones}/*`; delete city/zone Blade views; update tests
**Special cases:** state→city and city→zone dependent selects, postal-code comma parsing, zone store/state lookup props.

### Task 5.7 — Customers and addresses

**Files:** `CustomerController.php`, `CustomerAddressController.php`; `pages/Customers/*`, `pages/Addresses/*`; delete customer Blade views; update tests
**Special cases:** create/edit/show, image upload, zone/state lookup, Google Map location lookup endpoint (axios lookup only), customer addresses relation. **Addresses have routes but no Blade views** (`resources/views/dashboard/addresses` is absent) — build those React pages from the controller/service shape, with no Blade view to delete.

### Task 5.8 — Drivers

**Files:** `DriverController.php`; `pages/Drivers/*`; delete driver Blade views; update tests
**Special cases:** driver = `users.type='driver'`, image upload, zone/state, presence columns read-only, online/on-delivery/offline display from Task 3.6.

### Task 5.9 — Users (admins) and roles

**Files:** `AdminController.php`, `RoleController.php`; `pages/Users/*`, `pages/Roles/*`; delete user/role Blade views; update tests
**Special cases:** the `users` resource is `AdminController` on the `admins` table (`Admin` model, `admin` guard) — not the `User` model; email/mobile/code duplicate checks (keep AJAX endpoints), image, role permission matrix.

### Task 5.10 — Settings

**Files:** `SettingController.php`; `pages/Settings/Index.tsx`; delete settings Blade view; update tests
**Special cases:** static settings form, zip codes, translations. `ProfileController` exists but has **no route and no view** — do not build a profile page; leave the class alone.

**Phase 5 exit check:** every route in `php artisan route:list --path=admin` renders an Inertia page except auth/locale/logout endpoints; no `resources/views/dashboard/*` page views remain; full `php artisan test` passes.

---

## Phase 6 — Auth screens (gated on Figma)

**Status:** blocked on design. Keep the Blade auth screens working until the Figma frames exist.

### Task 6.1 — Login and auth layout

**Files:** `pages/Auth/Login.tsx`, `layouts/AuthLayout.tsx`, `AuthenticatedSessionController.php`
**Gate:** Figma login frame + admin branding.

- [ ] **Test:** `assertInertia` component/props; invalid credentials return errors; throttle behavior unchanged.
- [ ] **Implement:** `useForm` login, remember me, error messages, `AuthLayout`.
- [ ] **Verify:** redirect to intended URL; logout still posts.

### Task 6.2 — Password reset, confirm and verification

**Files:** auth pages/controllers, `lang/*`
**Gate:** Figma frames or explicit approval to derive from the auth layout.

- [ ] **Test:** each flow keeps its existing status/redirect messages.
- [ ] **Implement:** reset link/request/reset, confirm password, email verification notice.

---

## Phase 7 — New nav modules (each needs its own plan)

These modules do **not** exist in the backend and have no Figma screens yet. Do not start them inside this plan. For each: get the Figma frames + product rules, then write a separate plan using the Phase 5 recipe.

| Module | Backend work | Design needed | Depends on |
|---|---|---|---|
| Orders UI | done in Phase 3 | Orders list/detail/create frames | 3 |
| Reports · Sales | sales-by-day/hour/product/customer/return reports | report frames | 3 |
| Reports · Drivers | active/status/assign/daily summary | report frames | 3, presence |
| Reports · Finance | cash on hand / collection | finance frames | 3.6 |
| Reports · Marketing | abandoned cart, campaigns, coupons, points, featured | report frames | marketing |
| Reports · Customers Location | city/zone aggregation | report frame | customers, zones |
| Contact Requests | model, migration, CRUD | frame | — |
| Comments / Reviews | model, migration, moderation | frame | orders |
| Driver Ratings | model, migration, aggregation | frame | orders |
| Pre-Sales | customer pipeline | frames | customers |
| Marketing | ads, gift vouchers, coupons, rewards, notifications | frames | — |
| Return Products | return workflow UI + approvals | frames | 3.6 |
| Payment Services | provider config/transactions | frames | orders |
| Holidays | calendar CRUD | frame | — |
| System Logs / Pages | log viewer, static pages | frames | — |

**Rule:** enable a nav item only when its route, permissions, feature tests and design exist. No dead links.

---

## Phase 8 — Hardening and cutover

Exit criteria: accessibility/i18n/security/performance checks pass, the preview route is gone, no Blade dashboard page remains, docs/harness are updated, and staging is verified.

### Task 8.1 — Accessibility audit

- [ ] Axe/Lighthouse pass on Dashboard, Orders, Products, Customers (desktop + mobile); zero serious violations.
- [ ] Keyboard-only pass for every migrated page; focus returns after dialogs; table headers/actions are reachable.
- [ ] Fix findings with component-level changes, not page overrides.
- [ ] Commit: `fix(dashboard): resolve accessibility audit findings`.

### Task 8.2 — i18n and RTL audit

- [ ] Every visible string exists in `en.json` and `ar.json`; no hardcoded copy (grep + review).
- [ ] Arabic 360/1440 pass; charts/tables/sidebar do not clip; dates/currency use `Intl`.
- [ ] Commit: `fix(dashboard): complete Arabic translations and RTL`.

### Task 8.3 — Performance

- [ ] Dashboard query count stays ≤ 15; list pages ≤ 10; no N+1 in `latestOrders`/`lowStock`/`topSelling`.
- [ ] Route-level chunks only; Recharts loaded only on the dashboard; bundle report reviewed.
- [ ] Dashboard first render under the agreed budget on staging; skeletons prevent layout shift.
- [ ] Commit: `perf(dashboard): trim queries and bundles`.

### Task 8.4 — Security and permission matrix

- [ ] For every route: admin + permission → 200; missing permission → 403; guest → redirect to login.
- [ ] Props contain no passwords/tokens/other users' private data (review + tests).
- [ ] Upload validation, file paths, XSS (`dangerouslySetInnerHTML` absent), CSRF intact.
- [ ] Commit: `test(dashboard): cover the permission matrix`.

### Task 8.5 — End-to-end smoke and rollout

- [ ] Smoke: login → dashboard → create order → assign driver → deliver → dashboard numbers update; create/edit product; create customer/driver; switch language; logout.
- [ ] Remove the local preview route and pages (or keep behind `local` only).
- [ ] Delete remaining Blade dashboard views/layouts/assets; remove Bootstrap/jQuery/Alpine from the dashboard bundle (keep only if another Blade area uses them).
- [ ] Update `AGENTS.md` §11 if any convention changed; update `resources/js/dashboard/README.md`; update `.harness/project.json`.
- [ ] Deploy to staging: `npm ci && npm run build`, `php artisan migrate --force`, `php artisan config:cache`, `php artisan route:cache`, smoke.
- [ ] Production rollout after UAT; rollback = git revert of the phase PR (migrations are additive and reversible).
- [ ] Commit: `chore(dashboard): complete cutover and remove legacy dashboard`.

---

## Definition of Done (whole plan)

- [ ] Every admin route except auth/locale/logout renders a typed Inertia page.
- [ ] Dashboard matches Figma `2:43` at 1440 px; responsive at 360 px; Arabic RTL checked.
- [ ] Orders lifecycle, dashboard aggregates and all migrated CRUD have feature tests; permission denial is covered.
- [ ] `php artisan test`, `vendor/bin/pint --test`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` all pass.
- [ ] No Blade dashboard page, no dead nav item, no `console.log`, no `any`, no unused preview route.
- [ ] Design gaps and deviations are documented in the PR descriptions; new modules remain explicitly gated.
