# Hilwa dashboard migration: issue-detection plan

**Audit target:** `feat/dashboard-foundation` at `6e2d0cf`, 28 November 2026. **Blade comparison:** local `main` at `b71f488`. On this machine the React checkout is `../hilwa-dashboard-foundation`; running the commands in the Blade checkout measures a different application. Source paths below refer to the audited commit.

**Outcome:** one row per admin route, one verdict per supported workflow, and one repair task per defect. Start with the baseline below, fill the [coverage matrix](#coverage-matrix), then use the [phased repair plan](2026-11-28-dashboard-stabilization.md). The [original migration plan](2026-11-19-react-dashboard.md) supplies the intended workflows; a checked box there is not evidence for the current commit.

## Baseline: what was actually checked

| Check at `6e2d0cf` | Result | What it establishes |
| --- | --- | --- |
| Route list, controller-method reflection, React page inventory | 161 local admin routes; 4 registered actions have no implementation method; 72 non-test `.tsx` page files, including Preview and 3 error pages | Inventory, not 161 working endpoints or 72 verified screens. |
| `npm run typecheck` and production build | Both failed. `UserForm.tsx:59`, `TS17008`: first-name `FormField` is not closed before the last-name field. | A newly built dashboard cannot ship from this commit. Previously built assets or a working dev page are not proof. |
| TypeScript after closing that tag **in compiler memory only** | 13 further diagnostics in 9 files | The JSX error masks incompatible controls and page props. Source was not changed. |
| `npm run lint` / `npm run format:check` | ESLint: parser error and unused `Badge` in `RoleTable.tsx`. Prettier: parse error plus 79 file warnings. | Re-run both after parsing succeeds; style noise is separate from behavior. |
| `npm run test` | 82/82 Vitest tests passed in 33 files | Selected components and hooks passed; this did not exercise every page import, PHP response, or browser submission. |
| `php8.1 artisan test --env=testing --stop-on-failure` | 5 passed, 1 failed, 412 pending. `AddressTest.php:54` expected fixture ID 21 at position zero; actual ID was 1. | `tests/TestCase.php` calls `DatabaseSeeder` before each test; `CustomerAddressSeeder` inserts 20 addresses. Results for the other 412 are **unknown**. |
| Route/migration smoke and branch-scoped Pint | Routes listed; 38 migrations ran, none pending on the ordinary local DB (read-only check). Pint flagged 3 of 268 files: `Product.php`, `Variant.php`, `ProductImageFactory.php`. | Schema status is not a clean-install or production check. PHP tests used the separately verified MySQL `hilwa_test` database. |
| Production route-cache rehearsal, output redirected to a disposable path | Failed on **both** commits: Laravel cannot serialize `admin/verify-email` because `verification.notice` already exists. Five auth names are duplicated across guards. | A pre-existing deployment blocker for the original plan's `route:cache` step, not a React regression. Uncached `route:list` did not catch it. |
| Translation and design inventory | 1,120 leaves in each dictionary; of 1,003 distinct literal `t('…')` keys scanned, 66 are absent in each locale. Figma metadata confirms [English Dashboard, node 2:43](https://www.figma.com/design/Cnh7sFCSJuouecdVp03Lfk/E-commerce?node-id=2-43) is 1440×900. | Dynamic keys, actual RTL rendering and screenshot parity still need a browser. |

**Blade comparison (`b71f488`):** all 184 PHP tests passed (928 assertions), as did scoped Pint and the route/migration smoke checks. That checkout had no configured typecheck and its build stopped with `vite: not found` (exit 127). On the React checkout Vite ran and reported the JSX error above.

The React application checks above were run separately so a failure in one did not mask another. Local copies of the baseline logs are in `/tmp/opencode/hilwa-dashboard-audit-PyNjxu/`; the numbers and reproduction steps here do not depend on that directory surviving. The complete migration PHP suite, authenticated browser journeys, real multipart edits and staging load measurements remain unverified.

## A1: Establish the route and workflow inventory

- [ ] Record both commit IDs and the environment. Export routes from `routes/web.php`, `routes/admin.php` and `routes/admin_auth.php` via Laravel; include resource actions, closures, unnamed lookups, auth, status changes and settings operations. Record route **name + verb + URI**, not just sidebar entries. Preview is local/testing-only.
- [ ] For each action, resolve its handler and actual response: Inertia component, Blade view, redirect, JSON lookup, error page, intentionally unsupported action, or missing handler. Match Inertia names case-sensitively to `resources/js/dashboard/pages` and `app.tsx`. Also inspect empty methods: a method-exists check cannot catch a stub.
- [ ] Compare the same workflow at `b71f488`, including Blade partials, scripts, linked forms and flash behavior. Classify it as migrated, still Blade, new in React, pre-existing gap, or deliberately deferred. Compare all named web routes (including `routes/auth.php`) to catch collisions invisible in the admin-only list. For new modules use the accepted workflow, FormRequest and service tests as the reference. Keep disabled Figma navigation entries in a separate decisions list.

From the React checkout, these commands produce the working list without installing anything:

```bash
audit_dir=$(mktemp -d /tmp/opencode/hilwa-dashboard-audit-XXXXXX)
git rev-parse --short HEAD
php8.1 artisan route:list --path=admin --json > "$audit_dir/routes.json"
python3 - "$audit_dir/routes.json" > "$audit_dir/routes.tsv" <<'PY'
import csv, json, sys
rows = json.load(open(sys.argv[1]))
out = csv.writer(sys.stdout, delimiter='\t')
out.writerow(['name', 'method', 'uri', 'handler', 'middleware', 'response', 'Blade reference', 'verdict', 'issue/evidence'])
for r in rows:
    out.writerow([r['name'] or '(unnamed)', r['method'], r['uri'], r['action'], ', '.join(r['middleware']), '', '', 'untested', ''])
PY
git ls-files 'resources/js/dashboard/pages/*.tsx' | grep -v '\.test\.tsx$'
```

**Exit:** every exported route belongs to a group below and has a response classification or an explicit investigation owner. Every non-test page is accounted for, including special/error pages. Explain discrepancies before changing the denominator on a later commit.

## A2: Establish which automated checks can be trusted

- [ ] Record versions and use the locked dependencies, PHP 8.1 and the project's two Vite entries. Run the following as **independent checks** and save each exit status and first actionable error. Build to a fresh directory outside the repo. Smoke-test the built dashboard with no dev-server hot marker in the disposable deployment.

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build -- --outDir "$audit_dir/build"
git diff --name-only --diff-filter=ACMR 9ea3c73 -- '*.php' ':(exclude)resources/views/**' | xargs -r php8.1 vendor/bin/pint --test
php8.1 artisan migrate:status
```

- [ ] Before database tests, boot Laravel in `testing` and verify its resolved connection **and** `SELECT DATABASE()` identify the disposable `hilwa_test` MySQL DB. Do not use a database shared with a running app. Run `php8.1 artisan test --env=testing --filter=AddressTest` first; after fixture isolation run `php8.1 artisan test --env=testing` to completion and record all failures, not only the first one.
- [ ] Separate test-data pollution from application failures. Check empty tables, collection order promises, stable dates and whether permission helpers manufacture names the seeder lacks. Keep a small explicit fixture for each test; run demo-seed coverage separately. Re-run the original failure alone and alongside the affected suite.

**Exit:** a dated pass/fail/blocked result for every gate. A red build blocks browser sign-off; it does not block a source review of routes, permissions and form contracts. Begin repair R1 immediately rather than waiting for the entire audit.

## A3: Trace contracts, authorization and persistence

- [ ] On each matrix row trace **route → FormRequest → controller → service → repository/model → Inertia props → TS page/type → rendered action → submitted payload**. For each field record key, type, null/empty behavior, ID vs label, date/unit, and whether it is read, written, or validation-only. Use the actual response and submitted payload; matching TypeScript interfaces alone prove nothing.
- [ ] Build a permission matrix from the real `admin`-guard seeder, route/controller middleware, policies, `layouts/nav.ts` and row/empty-state buttons. Use Laravel feature tests with guest, wrong guard, admin without permission, view-only and the narrowly permitted actor. Assert the intended response and no data change on denial. Test privileged built-in roles separately. Review shared and per-page props against a field allowlist.
- [ ] For every supported mutation, verify the redirect, translated flash, persisted values and affected relationships, then reload. Submit invalid data and confirm the exact Laravel error key reaches its control, the form stays open and nothing partial is written. Include blank optional fields, multi-row inputs, existing files and failed replacement. Read-only endpoints should not change data.

**Exit:** each implemented action has a producer/consumer contract and evidence of its success and failure behavior, or an issue ID naming the missing proof. Prioritize access and possible data loss ahead of cosmetic differences.

## A4: Replay real operator journeys

- [ ] Use synthetic records in two isolated environments: Blade at the comparison commit and the built React candidate. Start both with equivalent meaningful data, including IDs that differ between states, cities and zones. For each supported journey, record the same inputs, visible choices, network result, stored result after reload and flash. Save sanitized evidence; no session headers, real customer records or credentials.
- [ ] Exercise each supported action in EN and AR: initial visit, linked visit, deep link/refresh, Back, valid/invalid submission and permission-limited view. Cover empty, populated and missing records; add loading/lookup failure, long Arabic names, nullable relations, multiple children and no-file/replacement-file cases where applicable. Use narrow roles for destructive controls and at least one complete allowed journey.
- [ ] Include cross-domain workflows: catalog setup → product with variants/images → order creation → assign driver → deliver → Dashboard/Reports; customer → addresses → later edit; admin login → locale switch → Blade Timeslots → React → logout. Inspect console, failed network requests and assets. A 200 response or green mocked submit is not a successful journey.

**Exit:** each supported workflow has browser evidence or a named blocker. Preserve the first differing step and the smallest failing fixture. If Blade is also broken, record that origin instead of calling it a migration regression.

## A5: Check usability, scale and close the audit

- [ ] Compare the rendered shell and Dashboard to frame `2:43` at 1440 px. Use `docs/design-tokens.md` and the existing dashboard primitives where no domain frame exists; record that design gap. Check 360/768/1280/1440 in both directions, keyboard-only navigation, focus return, labels/errors, contrast, accessible chart totals and horizontal overflow. Include 403/404/500 and expired-session handling.
- [ ] Reconcile static **and dynamic** translation keys plus server validation/flash text; exercise both languages with dates, currencies, statuses and counts. Check missing translations in accessible names as well as visible copy.
- [ ] Measure the Dashboard, Products, Customers, Orders and Reports on representative small and large synthetic datasets. Record row count, query count, payload bytes, first render and filter/pagination timings on the same setup. The original plan sets ≤15 queries for Dashboard summary and ≤10 for list pages. Agree staging time/size budgets before optimizing; measure again with the same data.
- [ ] Maintain two ledgers: **coverage** (`untested / blocked / passed / failed / intentional N/A with reason`) and **issues** (`ID / severity / origin: migration, inherited or new module / route / role-locale-data / expected / actual / evidence / owner / repair task / retest SHA`). Different screens sharing a cause can share a fix; each affected workflow retains its own retest row.

**Exit:** report counts of tested, blocked, failed and intentionally unsupported routes/workflows against the inventory. Every failure has a repair task, uncertain cases have a next test and owner, and the release decision names any residual risk. Never promote “not checked” to “passed.”

## Coverage matrix

Counts are route entries grouped by owning controller in the local export, not pages. For each group, expand the entries in `routes.tsv`; apply A3–A5 to **all** supported actions. Examples below capture the workflows that a generic CRUD checklist would miss.

| Workflow group | Routes | What to exercise | Repair phase |
| --- | ---: | --- | --- |
| Admin session, shell, dashboard, local preview | 11 | Blade login, logout, verification/password routes, intended return, locale, permissions, layout persistence, KPI ranges/polling; test error pages separately. | R2, R5, R6, R7 |
| Orders | 9 | Index/query state, create/edit/show, line snapshots and totals, driver assignment, status transitions, cancellation; there is no order destroy route. | R6 |
| Reports | 1 | Report-only role, real aggregates, populated/empty chart, today/7d/30d/custom, date boundaries and navigation. | R6 |
| Products | 7 | Stock, translations, variants, values, discounts, related products, cities, old/new images, delete behavior. | R2, R3, R4 |
| Categories | 9 | Parent/child creation (`categories.child.create`), edit under an existing parent, translations, image preservation. | R4 |
| Attributes and Attribute Values | 16 | Frontend type, translated values and lookups; mutations from the parent screen vs empty `values.*` page handlers. | R2, R4 |
| Units and Stores | 16 | Both domains' translations and language-specific lookups, selections, file/status changes; retain original names/URLs. | R3, R4 |
| Customers and Addresses | 15 | Multiple/default delivery/billing addresses, map lookup, retained IDs, photos, address list/detail/delete and compatibility of old address URLs. | R2, R5 |
| Drivers | 7 | Driver-only records, zone selection, password confirmation, photo changes, presence and order assignment. | R5, R6 |
| Admin Users and Roles | 17 | Distinct from customers; duplicate email/mobile/code checks, protected Admin, role grants/revocations and edit prefill. | R2, R3 |
| State lookup, Cities and Zones | 16 | State → city → zone, stale selections, store, postal-code input and delete permissions. | R2, R3 |
| Settings, static settings and ZIP codes | 9 | Each setting value type, false/zero vs missing, static toggles, ZIP lookup/write response and permission. | R2, R5 |
| Timeslots and days | 7 | Blade index/create/edit, day rows, batch update and rollback; classify empty show/destroy actions. | R2, R5 |
| Coupons | 7 | Product, date window, fixed/percent value, persisted/prepopulated fields, button visibility. | R2, R6 |
| Featured Products | 7 | Product, start/end dates, display order, active state and marketing permissions. | R6 |
| Return Requests | 7 | Order selection, reason, allowed status changes, stored order link and reports/dashboard reflection where specified. | R6 |
| **Total** | **161** | Add discovered links outside this prefix to a supplemental list; do not double-count them. | |

## Starting issue register

**Run** = reproduced by a command. **Source** = a specific disagreement or implementation fact verified in code, without claiming a browser reproduction. **Probe** = measurable risk with the decisive next check. **Boundary** = intentional/legacy behavior requiring a disposition. P0 blocks deployment (broken artifact or high-impact access/data risk); P1 breaks an operator workflow or makes its tests unreliable; P2 is usability/quality or a risk awaiting measurement. Promote findings when their observed impact warrants it.

| ID | Priority / evidence | Finding and where to look | Repair task |
| --- | --- | --- | --- |
| D01 | P0 · Run | Unclosed first-name `FormField` in `resources/js/dashboard/components/users/UserForm.tsx:59` blocks both the compiler and the production bundle. | R1.1 |
| D02 | P0 · Run (in-memory probe) | 13 masked diagnostics: `CityForm`, `ZoneForm`, `RoleForm`, `ui/file-upload.tsx`, `ZoneTable`, and Roles/Zones Create and Edit pages. Single-choice `Select`, `Badge.tone`, React drag events and declared form props disagree with callers. | R1.2 |
| D03 | P2 · Run | ESLint, Prettier and Pint are red independently of passing Vitest. See the specific files/counts in the baseline. | R1.3 |
| D04 | P1 · Run + source | Global demo seeding changes collection membership and positional assertions. Sorting the production address list to make this fixture first would hide the problem. | R1.4 |
| D05 | P0 · Source | Address reads/deletion have `auth:admin` but no domain permission middleware; `AddressTest` exercises them with an admin holding no permissions. Static-settings/ZIP mutations and `values.*` writes also need an explicit domain permission decision. | R2.1 |
| D06 | P0 · Source | `ProductController` assigns destroy to `edit_product`; the React index uses `delete_product`. City destroy requires `delete_city`, absent from `PermissionSeeder`; `ActingAsAdmin` calls `findOrCreate` and can mask that gap. Coupons index always supplies edit/delete actions and create link. | R2.2 |
| D07 | P1 · Run + boundary | `addresses.create/store/edit/update` resolve to missing methods; those four methods were empty on Blade. `AttributeValueController` has empty index/create/show/edit; Timeslot show/destroy are also stubs. Route presence alone is not a feature specification. | R2.3 |
| D08 | P0 · Source / deployment probe | `DatabaseSeeder` invokes demo factories and `AdminSeeder` provisions a fixed privileged bootstrap account. The latest reorder puts permissions before the admin role; it does not establish the state of an already deployed database. Deployment use/exposure is unverified. | R2.4 |
| D09 | P1 · Source | Admin `UserForm` posts `firstName`, `rolesName`, `confirmPassword`, `cityId` vs `first_name`, `roles_name`, `confirm-password`, `city_id`. Edit roles are keyed by name in `AdminService::editData`, but the form calls `.map()`; its city picker uses state IDs. | R3.1 |
| D10 | P1 · Source / Blade regression | `components/zones/ZoneForm.tsx` hardcodes empty city options. `ZoneRequest.php` requires `city_id`; `ZoneService::formData` supplies states and the Blade form has a state-to-city flow. | R3.2 |
| D11 | P1 · Source | `RoleForm` passes `string[]` and `mode="multi"` to the single-choice `ui/select.tsx`. `RoleRequest.php` requires an array; dropping extra grants to satisfy TypeScript would silently change access. | R1.2, R3.3 |
| D12 | P1 · Probe | Attribute, Category, Customer, Driver, Product, Store, Unit and User forms combine `forceFormData: true` with direct `.put()`. Pattern confirmed; browser-to-PHP field/file persistence is untested. Try a real update with/without a file and inspect the saved result. | R3.4 |
| D13 | P1 · Source | Customer create initializes empty address arrays without controls to populate them and uses `is_default` rather than `isDefault`. Customer/Driver forms omit `confirm-password` and use `image` where their StoreRequests accept `pic`. | R5.1, R5.2 |
| D14 | P1 · Source | `SettingForm.tsx` uses `displayName` / `booleanValue`; `SettingService` supplies `display_name` on reads and the StoreRequest accepts `display_name` / `boolean_value` on writes. Check edit prefill and false values as well. | R5.3 |
| D15 | P1 · Source | Coupons post `productId/startDate` vs `product_id/start_date`; Featured Products `startAt/displayOrder` vs `start_at/display_order`; Returns `orderId` vs `order_id`. Repository response keys also differ from TS consumers (e.g. coupon `product_name`). | R6.2 |
| D16 | P1 · Source | Reports calls `financialSummary.codPendingCollection.toLocaleString()`; `ReportRepository` sends `cod_pending_collection`. Driver and recent-order rows also mix naming conventions. An `assertInertia` top-level key can pass while rendering fails. | R6.3 |
| D17 | P1 · Source | Reports renders an undrawn `revenueChart` canvas despite a `revenueByPeriod` prop. Selecting custom sends only `range`; `SummaryRequest` also requires `from` and `to`, and `ReportService` returns only `filters.range`. | R6.4 |
| D18 | P1 · Source | `layouts/nav.ts` drops a route-bearing parent when its last child is filtered. A `view_report`-only admin loses the Reports entry; the rail's leaf resolution also needs checking. | R6.5 |
| D19 | P2 · Run (literal scan) | 66 keys missing in each locale, e.g. `coupons.table.product`, `attributes.show.displayOrder`. Equal dictionary sizes did not catch them. | R7.1 |
| D20 | P2 · Source / browser probe | `FormField.tsx` renders `<name>-error` on validation, while several forms add a hidden span with the same ID (e.g. Customer and User). Inspect the resulting accessibility tree, focus and announced server error. | R7.2 |
| D21 | P2 · Probe | `ProductRepository::list()` loads all products with images, category and unit. Unbounded result is confirmed; unacceptable latency is not. Measure count, bytes, queries and render time as the catalog grows. | R7.3 |
| D22 | Boundary | Timeslots and admin login still render Blade. The original plan defers React auth until design exists. Distinguish those working handoffs from deliberately disabled nav and from already-routed React modules (Reports, Coupons, Featured Products, Returns). | R5.4, R8.1 |
| D23 | P1 · Source / review | `AdminService::createData` returns role/state collections and user rows include email; review explicit client field allowlists against `AGENTS.md` §11.6. `ReturnRequestService::formData` queries `Order` directly rather than via a repository. | R2.5, R6.2 |
| D24 | P0 for cached deployment · Run / inherited | `routes/auth.php` and `routes/admin_auth.php` share `verification.notice`, `verification.verify`, `verification.send`, `password.confirm` and `password.update`. An isolated `APP_ENV=production APP_ROUTES_CACHE="$audit_dir/routes-cache.php" php8.1 artisan route:cache` failed on both commits. Check the localization-aware deployment procedure as well as each guard's URL generation. | R2.6, R8.1 |

The register is a starting backlog. An additional issue discovered in any row gets a new ID and a named repair/retest task; it does not disappear because that domain's earlier migration was marked complete.
