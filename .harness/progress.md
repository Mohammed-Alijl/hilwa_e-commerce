# Harness Progress

## Current dashboard status

- Worktree: `feat/dashboard-foundation`.
- Plan: `docs/superpowers/plans/2026-11-19-react-dashboard.md`.
- Detailed execution ledger: `.superpowers/sdd/2026-11-19-react-dashboard/progress.md`.
- Phases 0–2 are verified; Phase 3 (Orders) is in progress.
- [x] Permission filtering, hidden unbuilt routes, typed shared props and Ziggy global.
- [x] Persistent active-group and URL-boundary regressions verified RED→GREEN.
- [x] Blade navigation bridge verified RED→GREEN; admin guard and permission denial preserved.
- [x] Full frontend/backend/harness gates and final navigation screenshots (191 PHP tests / 994 assertions, 26 Vitest tests; all five harness gates passed).
- Navigation QA: 360/768/1280/1440, labelled 72px rail, visible keyboard focus, Escape focus return, Blade full visits. Legacy avatar/light.css 404s remain outside this feature.
- [x] Task 2.3 Header, language and user menus (six behavior tests, image URL regression, full harness gates and keyboard/visual QA passed).
- [x] Task 2.4 Flash toasts and error handling (195 PHP tests / 1017 assertions, 36 frontend tests, all five gates, 1440/360 browser and keyboard QA).
- [x] Task 2.5 RTL/locale QA (197 PHP tests / 1051 assertions, 38 frontend tests, all five gates; en/ar at 360/768/1280/1440, no clipped nav labels or overflow, keyboard menus/drawer and locale round-trip).
- Phase 2 handoff: i18next initializes before render; Blade owns root language/direction; forced locale URLs preserve path/query and reset English sessions. Shell keeps established tokens, guard/permission filtering and Figma desktop geometry. Messages/store status remain unavailable without backend data; legacy Blade asset 404s are unchanged.
- [x] Task 3.1 Orders enums and schema (migrations reversible; 7 order / 4 payment / 4 return values; full PHP suite 199 tests / 1089 assertions).
- [x] Task 3.2 Order models and factories (relations, enum/money/date casts, `items_total`, factory states; full suite 204 tests / 1119 assertions).
- [x] Task 3.3 Order repository and bindings (status/payment/driver/date/search filters, eager loading, range aggregates; full suite 215 tests / 1157 assertions).
- [x] Task 3.4 Order lifecycle service (cent-based totals, server-owned number/snapshots, locked transitions, transactional item replacement, whitelisted lookups; 39 service tests / 121 assertions).
- [x] Task 3.5 Order endpoints and validation (six named actions, admin guard/permissions, whitelisted Inertia contracts and matching TS types, item/money validation, flash translations and filtered pagination links).
- [x] Task 3.6 Returns, presence and cash data (bound ReturnRequestRepository pending count; disjoint driver presence split; uncollected delivered COD total; three logging OrderService aggregates).
- Task 3.6 verification: full harness `/tmp/opencode/t36-harness.log` passed all five gates (285 PHP tests / 1477 assertions, 38 Vitest tests, Pint/lint/format, types, isolated build and read-only smoke). 3 dashboard-data tests plus 45 service tests / 142 assertions green after RED. Local Orders migrations remain pending; backend-only, no routes or UI changed.
- [x] Task 3.7 Demo seeders: added idempotent, production-guarded order and return seeders with deterministic Figma latest-order fixtures, 24 hourly orders, 30-day history, low stock, unassigned orders, expiring discounts, pending returns, and driver presence mix. `DemoSeederTest` verifies counts, dashboard aggregates, latest-order values, no-op in production, and idempotency. Focused test: 4 passed / 63 assertions; Pint clean. Full `harness verify` passed: 289 PHP tests / 1540 assertions, 38 Vitest tests, Pint/ESLint/Prettier, typecheck, isolated build and read-only route/migration smoke. An initial full run hit a MySQL deadlock; the sequential rerun passed. Order migrations remain pending in the ordinary local database; the test suite applied them only to the configured testing database. Existing build chunk-size warning remains.
- [x] Task 3.8 Orders index: added typed server-prop list, query-string filters, paginated table, localized amounts/dates, status/payment pills, permission-gated create links, bilingual labels and enabled Orders navigation. Added frontend behavior tests and retained Inertia component/prop/guard/permission assertions. Full harness run passed: 289 PHP tests / 1540 assertions, 42 Vitest tests, Pint, ESLint, Prettier, TypeScript, production build and route/migration smoke. Build now excludes test files from the page glob (3163 modules); existing unresolved font references and large Preview/app chunks remain. Orders is not a frame in the current Figma file, so the page follows shell tokens and existing primitives; automated responsive styles are present, but browser screenshot QA could not be completed. The ordinary local DB still has Orders migrations pending.
- [x] Task 3.9 Order create/edit: added shared React editor and Create/Edit Inertia pages, searchable active product selection, customer/driver/payment selects, item add/remove and quantity/price editing, cent-based display totals, and field-level server errors. Form posts only FormRequest fields through named routes; no calculated totals or product snapshots are submitted. Feature Inertia assertions now resolve Create/Edit components. Targeted OrderHttpTest passed 22 tests / 178 assertions; full harness passed 289 PHP tests / 1540 assertions and 45 Vitest tests, Pint, ESLint, Prettier, TypeScript, production build and route/migration smoke. Browser screenshot QA could not be completed in the previous browser run; the Orders form screens are absent from Figma, and reuse existing shell tokens/components. Existing unresolved font references, large shared chunks and pending ordinary-local Orders migrations remain.
- [x] Task 3.10 Order detail/status actions: added the Show Inertia page, server-provided allowed status transitions and driver lookup props, snapshot/items and summary components, permission-gated assignment/status/cancel actions, and accessible cancel confirmation with server errors. Added named status, driver, and cancel routes using validation-only FormRequests and the existing OrderService transaction rules. `edit_order` protects each mutation; invalid transitions and invalid driver types return field errors. Targeted OrderHttpTest passed 27 tests / 200 assertions; full harness passed 294 PHP tests / 1562 assertions and 48 frontend tests, Pint, ESLint, Prettier, TypeScript, production build and route/migration smoke. Browser screenshot QA could not be completed; order-specific Figma screens are absent and the page follows current shell tokens. Existing font-reference/build-size warnings and pending ordinary local Orders migrations remain.
- [x] Phase 3 Orders exit checks: focused `Order|DashboardData` PHP run passed 95 tests / 498 assertions; new HTTP journey passes create → confirm → assign driver → dispatch → deliver, verifies `delivered_at` and cash-on-hand aggregate. `npm run test` passed all 48 tests and production build passed after final form updates. Route listing confirms resource and status/driver/cancel named endpoints. Browser screenshot/keyboard walkthrough remains unverified; the source Figma file has no Orders screens, and the base `/admin` analytics dashboard remains for Phase 4.
- Task 3.5 verification: full harness `/tmp/opencode/t35-harness.log` passed all five gates (279 PHP tests / 1465 assertions, 38 Vitest tests, Pint/lint/format, types, isolated build and read-only smoke). `route:list --path=admin/orders` confirms auth/locale/permission middleware and no destroy route. Orders page files are intentionally pending Tasks 3.8–3.10; backend assertions temporarily skip component file existence, and navigation stays hidden. Do not ship this branch until real pages and Phase 3 exit QA are complete. Local Orders migrations remain pending.
- Task 3.4 verification: full harness `/tmp/opencode/t34-harness.log` passed all five gates (254 PHP tests / 1278 assertions, 38 Vitest tests, Pint/lint/format, types, isolated build and read-only smoke). Testing migrations are applied; the ordinary local database still has the four Orders migrations pending. No UI or routes changed. Existing build chunk-size warning remains.
- Phase 3 order statuses follow the approved defaults; revenue excludes cancelled/returned, cash on hand is delivered COD without `cash_collected_at`, driver presence is driver-app-owned, and orders are never hard-deleted.

## Previous service-refactor status

- Initialized: 2026-11-17T18:48:41.975916+00:00
- Active feature: none — all 21 tasks are complete; only the human merge gate remains.
- Plan: `plan.md`; detailed evidence and rulings: `.superpowers/sdd/plan/progress.md`.
- T01–T06 already committed on `refactor/service-architecture`; do not repeat them.
- Continue in this checkout as previously agreed; no new worktree or dependency installation.

## Phase 5.1 shared infrastructure handoff — 2026-11-23

- D46 passing: added generic typed `DataTable`, shared `FormField`, locale-aware date/money/number formatters, and shared paginator types.
- Added empty/loading table behavior and query-string unknown-param coverage.
- Targeted tests: 7 passed; typecheck, ESLint and Prettier passed.
- D47 Products React migration passing: added Index/Create/Edit/Show Inertia pages, ProductTable/ProductForm/ProductTable components, ImageUploader/DiscountEditor/VariantEditor, format and product-variants formatters/lib, products types and lang keys; wired `ProductController` to Inertia with `view_product`/`add_product`/`edit_product` permission middleware; `ProductTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite 20 ProductTest tests (287 assertions), 11 product Vitest tests, typecheck, ESLint, Prettier all pass.
- D48 Categories React migration passing: added Index/Create/Edit/Show Inertia pages, CategoryTable/CategoryForm components, categories types and en/ar lang keys; wired `CategoryController` to Inertia with `view_category`/`add_category`/`edit_category`/`delete_category` permission middleware; added `indexData`/`formData`/`showData` to `CategoryService`; `CategoryTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite 21 CategoryTest tests (167 assertions), 2 category Vitest tests, typecheck, ESLint, Prettier all pass.
- D49 Attributes React migration passing: added Index/Create/Edit/Show Inertia pages, AttributeTable/AttributeForm components, attributes types and en/ar lang keys; wired `AttributeController` to Inertia with `view_attribute`/`add_attribute`/`edit_attribute`/`delete_attribute` permission middleware; added `indexData`/`formData` to `AttributeService`, mapped `showData` to plain arrays; `AttributeTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite 17 AttributeTest tests (84 assertions), 2 attribute Vitest tests, typecheck, ESLint, Prettier all pass.
- D50 Units React migration passing: added Index/Create/Edit/Show Inertia pages, UnitTable/UnitForm components, units types and en/ar lang keys; wired `UnitController` to Inertia with `view_unit`/`add_unit`/`edit_unit`/`delete_unit` permission middleware; added `indexData`/`formData`/`showData` to `UnitService`; `UnitTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite 16 UnitTest tests (77 assertions), 2 unit Vitest tests, typecheck, ESLint, Prettier all pass.
- D51 Stores React migration passing: added Index/Create/Edit/Show Inertia pages, StoreTable/StoreForm components, stores types and en/ar lang keys; wired `StoreController` to Inertia with `view_store`/`add_store`/`edit_store`/`delete_store` permission middleware; added `indexData`/`formData`/`showData` to `StoreService`; `StoreTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite 16 StoreTest tests (87 assertions), 2 store Vitest tests, typecheck, ESLint, Prettier all pass.
- D52 Customers React migration passing: added Index/Create/Edit/Show Inertia pages, CustomerTable/CustomerForm components, customers types and en/ar lang keys; wired `CustomerController` to Inertia with `view_customer`/`add_customer`/`edit_customer`/`delete_customer` permission middleware; added `indexData`/`formData`/`showData` to `CustomerService`; `CustomerTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite 16 CustomerTest tests (193 assertions), 2 customer Vitest tests, typecheck, ESLint, Prettier all pass.
- D53 Drivers React migration passing: added Index/Create/Edit/Show Inertia pages, DriverTable/DriverForm components, drivers types and en/ar lang keys; wired `DriverController` to Inertia with `view_driver`/`add_driver`/`edit_driver`/`delete_driver` permission middleware; added `indexData`/`formData`/`showData` to `DriverService`; `DriverTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite 16 DriverTest tests (130 assertions), 2 driver Vitest tests, typecheck, ESLint, Prettier all pass.
- D54 Reports React migration passing: added ReportsController index action serving Inertia page via ReportService; added ReportRepositoryInterface/Repository for read-only report data aggregation (sales summary, revenue by period, order status breakdown, top products, driver performance, financial summary, recent orders); added React Reports Index page with KPI cards, status breakdown, tables; added `view_report` permission, `reports.index` route, nav entry, en/ar lang keys; `ReportsTest` covers Inertia component/prop assertions, data accuracy, and 403 permission denial. Full suite ReportsTest 3 passed (50 assertions), typecheck, ESLint, Pint all pass.
- D55 Coupons React migration passing: added CouponController with full CRUD serving Inertia pages via CouponService; added CouponRepositoryInterface/Repository on top of ProductDiscount model (list, find, create, update, delete); added React coupons pages (Index/Create/Edit/Show) with CouponTable, CouponForm components, coupons types and en/ar lang keys; wired `view_coupon`/`add_coupon`/`edit_coupon`/`delete_coupon` permission middleware; `CouponTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite CouponTest 12 passed (76 assertions), typecheck, ESLint, Pint all pass.
- D56 Featured Products React migration passing: added FeaturedProductController with full CRUD serving Inertia pages via FeaturedProductService; added FeaturedProductRepositoryInterface/Repository on top of ProductFeatured model (list, find, create, update, delete); added React featured products pages (Index/Create/Edit/Show) with FeaturedProductTable, FeaturedProductForm components, featured-products types and en/ar lang keys; wired `view_marketing`/`add_marketing`/`edit_marketing`/`delete_marketing` permission middleware; route registered as `featured-products` resource; nav entry enabled under Marketing group. `FeaturedProductTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite FeaturedProductTest 12 passed (76 assertions), typecheck, ESLint, Pint all pass.
- D57 Return Requests React migration passing: extended ReturnRequestRepositoryInterface/Repository with full CRUD methods (all, find, create, update, delete) on top of existing pendingCount(); added ReturnRequestController with full CRUD serving Inertia pages via ReturnRequestService; added React return requests pages (Index/Create/Edit/Show) with ReturnRequestTable, ReturnRequestForm components, return-requests types and en/ar lang keys; wired `view_return`/`add_return`/`edit_return`/`delete_return` permission middleware; route registered as `return-requests` resource; nav entry enabled under Others group; added ReturnStatus to shared types/models.ts. `ReturnRequestTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite ReturnRequestTest 12 passed (75 assertions), typecheck, ESLint, Pint all pass.
- D58 Settings React migration passing: converted SettingController from Blade to Inertia (Index/Create/Show/Edit) with plain-array props and view_setting/add_setting/edit_setting/delete_setting permission middleware. Updated SettingService::indexData/formData/showData to return whitelisted arrays instead of raw Eloquent models. Added React settings pages (Index/Create/Edit/Show) with SettingTable/SettingForm components, settings types and en/ar lang keys. `SettingTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite SettingTest 12 passed (75 assertions), typecheck, ESLint, Pint all pass.
- D59 Users React migration passing: converted AdminController (Users) from Blade to Inertia (Index/Create/Show/Edit) with plain-array props and view_user/add_user/edit_user/delete_user permission middleware. Updated AdminService to return whitelisted arrays instead of raw Eloquent models, combining first_name/last_name into name for the client. Added React users pages (Index/Create/Edit/Show) with UserTable/UserForm components, users types and en/ar lang keys. `UserTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite UserTest 14 passed (121 assertions), typecheck, ESLint, Pint all pass.
- D60 Roles React migration passing: converted RoleController from Blade to Inertia (Index/Create/Show/Edit) with plain-array props and view_role/add_role/edit_role/delete_role permission middleware. Updated RoleService to return whitelisted arrays instead of raw Eloquent models. Added React roles pages (Index/Create/Edit/Show) with RoleTable/RoleForm components, roles types and en/ar lang keys. `RoleTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite RoleTest 12 passed (73 assertions), typecheck, ESLint, Pint all pass.
- D61 Cities React migration passing: converted CityController from Blade to Inertia (Index/Create/Show/Edit) with plain-array props and view_city/add_city/edit_city/delete_city permission middleware. Updated CityService to return whitelisted arrays instead of raw Eloquent models, adding indexData/formData/showData/editData/delete methods. Added React cities pages (Index/Create/Edit/Show) with CityTable/CityForm components, cities types and en/ar lang keys. `CityTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite CityTest 12 passed (73 assertions), typecheck, ESLint, Pint all pass.
- D62 Zones React migration passing: converted ZoneController from Blade to Inertia (Index/Create/Show/Edit) with plain-array props and view_zone/add_zone/edit_zone/delete_zone permission middleware. Updated ZoneService to return whitelisted arrays instead of raw Eloquent models, adding indexData/formData/showData/editData methods. Added React zones pages (Index/Create/Edit/Show) with ZoneTable/ZoneForm components, zones types and en/ar lang keys. `ZoneTest` covers Inertia component/prop/guard assertions plus seven 403 denial cases. Full suite ZoneTest 12 passed (80 assertions), typecheck, ESLint, Pint all pass.
- D63 Addresses React migration passing: converted CustomerAddressController from Blade to Inertia (Index/Show) with plain-array props and preserved destroy() redirect-back behavior. Updated CustomerAddressService to return whitelisted arrays instead of raw Eloquent models, adding indexData/showData methods. Added React addresses pages (Index/Show) with AddressTable component, addresses types and en/ar lang keys. `AddressTest` covers component/prop assertions and destroy success. Full suite AddressTest 3 passed (30 assertions), typecheck, ESLint, Pint all pass.

## Phase 4 analytics dashboard handoff — 2026-11-22

- D37–D45 passing: dashboard summary contract, aggregate repository, `/admin` Inertia route, permission gate, KPI cards, revenue/orders chart, status donut, latest orders, low-stock/top-selling tables, operational cards, date range and 60-second poll.
- Legacy `resources/views/dashboard/dashboard.blade.php` removed after React route and feature coverage passed.
- Browser QA completed at 1440 px and 360 px with deterministic demo data. 1440 px uses the six-column KPI row and desktop chart/table layout; 360 px uses mobile stacking and full-width date range.
- Full harness verify passed; deterministic demo data was seeded only in the ordinary local database for visual QA and is non-production.

## Task checklist

- [x] T01 Test infrastructure
- [x] T02 Image service
- [x] T03 Unit
- [x] T04 State
- [x] T05 City
- [x] T06 Zone
- [x] T07 Timeslot and Day
- [x] T08 Attribute
- [x] T09 AttributeValue
- [x] T10 Store
- [x] T11 Category
- [x] T12 Role
- [x] T13 Admin
- [x] T14 Profile
- [x] T15 Auth
- [x] T16 Driver
- [x] T17 Setting
- [x] T18 Customer
- [x] T19 Product
- [x] T20 Deprecated plumbing
- [x] T21 Documentation and verification
- [ ] Whole-branch review and human merge decision

## Verification

- Previous T06 evidence: suite passed, 26 tests / 77 assertions (see execution ledger).
- T07 resume: direct PHPUnit passed, 6 tests / 24 assertions; refactor still in progress.
- T07 completed: `php artisan test --env=testing` exit 0 (36 passed + 1 deprecation-only result, 110 assertions); 10 touched PHP files clean under Pint. Four regression cases failed first, then passed. Routes unchanged except the previously recorded unit-languages name.
- T08 completed: full suite exit 0 (47 passed + 1 deprecation-only result, 149 assertions); 9 PHP files clean under Pint; routes unchanged. Translation, type-transition, deletion protection, and AJAX behavior covered.
- T09 completed: full suite exit 0 (56 passed + 1 deprecation-only result, 204 assertions); 8 PHP files clean under Pint; routes unchanged. Three upload/deletion failure-safety cases verified RED→GREEN.
- T10 completed: full suite exit 0 (65 passed + 1 deprecation-only result, 239 assertions); 7 PHP files clean under Pint; routes unchanged. State lookup and update-language regressions verified RED→GREEN.
- T11 completed: full suite exit 0 (80 passed + 1 deprecation-only result, 337 assertions); 7 PHP files clean under Pint; routes unchanged. Subtree rollback, image safety, and validation cases verified RED→GREEN.
- T12 completed: full suite exit 0 (92 passed + 1 deprecation-only result, 382 assertions); 9 PHP files clean under Pint; routes unchanged. Role show, input validation, and permission-write rollback verified RED→GREEN.
- T13 completed: AdminTest 22 tests / 146 assertions; full suite exit 0 (114 passed + 1 deprecation-only result, 528 assertions); 9 touched PHP files clean under Pint; route:list diff against T12 empty.
- T14 completed: ProfileUpdateTest 9 tests / 30 assertions; full suite exit 0 (123 passed + 1 deprecation-only result, 558 assertions); 8 touched PHP files clean under Pint; route files unchanged.
- T15 completed: AdminLoginTest 7 tests / 27 assertions (5 baseline pass + 2 service tests RED→GREEN); full suite exit 0 (130 passed + 1 deprecation-only result, 585 assertions); 6 touched PHP files clean under Pint; route files unchanged.
- T16 completed: DriverTest 10 tests / 66 assertions; full suite exit 0 (140 passed + 1 deprecation-only result, 651 assertions); 7 touched PHP files clean under Pint; route files unchanged.
- T17 completed: SettingTest 10 tests / 41 assertions; full suite exit 0 (150 passed + 1 deprecation-only result, 692 assertions); 10 touched PHP files clean under Pint; route files unchanged.
- T18 completed: CustomerTest 16 tests / 122 assertions; full suite exit 0 (166 passed + 1 deprecation-only result, 814 assertions); 20 touched PHP files clean under Pint; route files unchanged.
- T19 completed: ProductTest 11 tests / 94 assertions; full suite exit 0 (177 passed + 1 deprecation-only result, 908 assertions); 6 touched PHP files clean under Pint; route files unchanged.
- T20 completed: deleted `AttachmentTrait`, `BasicRepositoryInterface` and the orphaned `EntityRepository`; zero hits for `use App\Traits|BasicRepositoryInterface|AttachmentTrait|->run(` under `app/`; full suite exit 0 (177 passed + 1 deprecation-only result, 907 assertions — one redundant trait assertion removed from DriverTest); `pint --test --dirty` clean; route files unchanged and `route:list` exit 0.
- T21 completed: `php artisan test` exit 0 (177 passed + 1 deprecation-only result, 907 assertions); `php artisan route:list` exit 0; route files differ from `main` only by the two previously recorded `->name(...)` additions (`dashboard`, `unit-languages`), with no URI/method/middleware changes; `pint --test --dirty` clean (0 PHP files dirty); deprecated-plumbing grep zero hits; `git diff --check` clean.
- Harness verify (rerun 2026-11-18): test passed (exit 0), lint passed (exit 0, 145 PHP files), smoke passed (exit 0), typecheck unavailable, build failed (exit 127 — `vite: not found`, node_modules absent and installs frozen). Build is recorded as unavailable, not passing; this branch changes zero frontend/build files, so the gate is unrelated to the PHP-only refactor.
- Harness handoff completed (2026-11-18T08:44:41Z, exit 0); record appended below.
- Whole-branch review (fresh context): "With fixes" — two Critical defects fixed with RED→GREEN proof: four services caught `Throwable` without importing it (no logging), and two services deleted old uploads inside DB transactions before later writes could fail. `php artisan test` exit 0 (183 passed + 1 deprecation-only result, 928 assertions, 6 new tests); harness verify test/lint/smoke passed, typecheck and build unavailable (unchanged); `git diff --check` clean.
- Outstanding for owner at merge: driver `mobile_number` is validated but not written (pre-existing legacy gap, deliberately preserved by T16); `.env.testing` is gitignored so the suite needs local DB setup; frontend build cannot run here (no node_modules, installs frozen, zero frontend files changed).

## Handoff 2026-11-18T08:44:41.155871+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-21T10:53:02.194862+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-21T18:09:18.581015+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-21T19:53:26.765994+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-22T10:40:06.046015+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-22T12:29:45.070575+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-22T12:50:19.268360+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-22T13:14:58.766478+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-22T13:20:56.794581+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-23T07:56:37.731449+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Runtime error sweep — 2026-11-30

- [x] Reports page now consumes the server's snake_case props and renders the shared `RevenueOrdersChart` instead of an empty `<canvas>`; two Vitest regressions were watched RED (undefined `toLocaleString`) then GREEN.
- [x] Address resource registers only `index/show/destroy`, constrains the id to digits (so `/admin/addresses/create` returns 404 instead of a 500 from the typed `show`), and uses existing `view_customer` / `edit_customer` permissions. Six `AddressTest` cases cover routes, permissions and the path collision; the stale `CustomerTest` caller now grants `edit_customer`.
- [x] Stale Blade-era assertions in `InertiaLegacyNavigationTest` and `SmokeTest` now assert the Inertia component/`dashboard-react` root; seven targeted tests pass.
- [x] Shared `Select` viewport now respects available height; driver forms receive zone options and store forms receive language options, each with a new Vitest regression.
- [x] Added placeholder images/CSS for missing asset URLs. An initial `public/admin/` CSS shim shadowed Laravel's `/admin` route on the dev server; it was removed and the dashboard route re-verified.
- Verification: full PHP suite `421 passed / 2661 assertions` (`/tmp/opencode/hilwa-full-suite-final.log`); `npm run test` 38 files / 90 tests; typecheck, ESLint and Prettier clean; isolated production build passed (existing >500 kB chunk warning); Pint clean across 269 changed PHP files.
- Browser CDP sweep (`/tmp/opencode/hilwa-verify/report.json`): `/admin`, `/admin/reports` (en + ar), `/admin/addresses` all render with the correct `dir`, zero JS exceptions; `/admin/addresses/create` returns 404; checked placeholder image/CSS URLs all return 200.
- Gate preserved: local worktree only — no merge or push until the human merge gate is cleared.
- Harness verify (`/tmp/opencode/hilwa-harness-verify-final.log`): all five gates passed — PHP+Vitest tests, Pint/ESLint/Prettier, TypeScript, isolated production build, route/migration smoke. Result also recorded in `.harness/last-verification.json`.

## Handoff 2026-11-30T09:06:24.607702+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-30T10:08:10.370377+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Handoff 2026-11-30T11:54:20.541764+00:00

- Run `harness verify` and record the result above.
- Active feature: inspect `.harness/features.json`.
- Next agent: read `AGENTS.md`, then continue only the active feature.

## Attributes parity — 2026-12-05

- [x] Attributes list now has server-side search and pagination (15/30/50/100, query-string state) matching Categories; `AttributeTest` covers search and page size.
- [x] Attribute details open in a modal from the list name, fed by eager-loaded index props; the `attributes.show` route/page stays for direct visits.
- [x] Create and edit forms match the legacy Blade pages: create is locked to English and submits as "Create attribute"; edit swaps the name from `name_translations` on language change; the frontend type is locked for color/image with values and limited to menu/list for menu/list with values.
- [x] `AttributeService::formData()` always returns `attribute` (null on create, row with values on edit); `AttributeFormProps` uses `AttributeRow`.
- Verification: full PHP suite `436 passed / 2935 assertions`; full Vitest `124 passed / 44 files`; `npm run typecheck`, `npm run lint`, Prettier on touched files, `pint` and `npm run build` clean. Browser check: edit menu attribute offers only Menu/List, color attribute locks the type, zero console exceptions.
- Known pre-existing: repo-wide `npm run format:check` still reports 25 untouched files.
- [x] Coupons list now has server-side product-name search and pagination (15/30/50/100, query-string state) with a results count and permission-aware actions; product names link to the show page.
- [x] Coupon delete dialog interpolates the product name; dates and values are formatted (fixed amounts use the shared currency).
- [x] Coupon validation rejects zero values and percents above 100 on store and update; edit keeps an inactive current product; create shows the product placeholder.
- Verification: full PHP suite `441 passed / 2999 assertions`; full Vitest `129 passed / 45 files`; `npm run typecheck`, `npm run lint`, Prettier on touched files, `pint` and `npm run build` clean. Browser check: EN/AR search, dialog, edit prefill and RTL pass with zero console errors.

## Featured products — 2026-12-05

- [x] Cleanup: deleted the orphaned `featured-products.show` page/route/type/i18n keys (nothing linked to it; the list already shows every field), removed its test and permission case, and unified the English create label ("Feature a product"). Verification: `php artisan test --filter FeaturedProductTest` 14 passed / 107 assertions, typecheck, lint, Prettier and `npm run build` clean; `route:list --name=featured` shows 6 routes.


- [x] Follow-up: Arabic "add" label corrected to "إضافة منتج مميز" (list button, create title, submit); the product cell links to `products.show` behind `view_product`. Verified: targeted Vitest 2 passed, typecheck/lint clean, browser shows the link (`/ar/admin/products/103`), the new label, and create → index with "تمت إضافة المنتج المميز بنجاح". Pushed in `4fcf096`.
- [x] Fixed the list rendering: the table read `featuredProducts.table.*`/`featuredProducts.empty` while the keys live under `featuredProducts.index.*`, and the snake_case server row was typed as camelCase (empty product/date cells, `undefined`). Types, table, form, show and edit now all use the server's snake_case fields.
- [x] Added server-side search (product name) and pagination (15/30/50/100, query-string state) with a results count, mirroring Coupons: new `FeaturedProduct\IndexRequest`, `paginate()` on the repository/interface, paginated `indexData()` and a `FeaturedProductFilters` bar.
- [x] Delete action now uses the shared ghost icon button; create/edit/delete are permission-gated (`add_marketing`/`edit_marketing`/`delete_marketing`) and the form posts the FormRequest field names so it validates again.
- [x] Added the missing `success_messages.featured-product.*` EN/AR keys; dates are formatted with the active locale.
- Verification: full PHP suite `446 passed / 3071 assertions`; full Vitest `132 passed / 46 files`; `npm run typecheck`, `npm run lint`, Prettier on touched files, `pint`, `npm run build` clean. Browser E2E (AR RTL): translated headers, formatted rows, search, pagination (`?per_page=5` → 3 pages), ghost delete, create/edit/delete toasts, zero console errors.

## Coupons UI polish — 2026-12-05

- [x] Coupon code opens the details in a `CouponShowModal` (client state on the index) instead of navigating; `coupons.show` stays for direct visits, matching Customers/Attributes.
- [x] Product names link to the existing `products.show` route when the admin has `view_product`, otherwise plain text.
- [x] Delete action uses the shared ghost icon button (`text-muted hover:text-destructive`) like the customer list.
- [x] `FlashToasts` now pairs each server flash with a success/error icon and tone; create/edit/delete toasts confirmed in EN/AR.
- Verification: CouponTest `21 passed / 170 assertions`; full Vitest `130 passed / 45 files`; `npm run typecheck`, `npm run lint`, Prettier on touched files, `pint`, `npm run build` clean. Browser E2E: modal open/Escape, product link, delete button class, create/edit/delete toasts, AR RTL, zero console errors.
- Skipped: no new notification library — reused the existing Radix flash toast (`sweetalert2` stays legacy-CDN only).

## Sidebar error and add-user reload fix — 2026-12-06

- Root cause: Vite's dev watcher full-reloaded every open tab on `public/build/**` writes (1251 reloads during builds) and `storage/**` session writes, aborting in-flight Inertia navigations and form POSTs; the error boundary then showed "Something went wrong" until a refresh.
- `vite.config.js` now ignores `storage/**`, `public/build/**` and Vitest `*.timestamp-*.mjs`; `HandleInertiaRequests::version()` returns null in local dev when `public/hot` exists, so builds no longer 409-reload open tabs.
- Fixed the `ZoneRepository::listActiveStores()` regression from `ce45422` (`Store::active()` → `Store::where('status', 1)`), which 500'd zone create/edit.
- Verification: production build with the dev server open → 0 reloads; 5/5 Definitions → Users navigations clean; add-user E2E saved with the AR success flash; zone create/edit render; PHP suite 448 passed / 3134 assertions; Vitest 47 files / 133 tests; typecheck, ESLint, Prettier, Pint pass.

## Coupons code rebuild — 2026-12-05

- [x] Rebuilt Coupons as real coupon codes for specific products: new `coupons` table/model/seeder (`DEMO10`–`DEMO25` on demo products), refreshed only the coupons migration, left `product_discounts` (13 rows) untouched.
- [x] Backend uses `App\Models\Coupon` with unique code validation, code-or-product search, paginated index, and existing routes/permissions/flash keys; added missing `success_messages.coupon.*` keys in EN/AR.
- [x] React Coupons list/form/show now include the code column/field/detail and a code+product delete dialog; EN/AR strings and Vitest tests updated.
- Verification: CouponTest `21 passed / 170 assertions`; full PHP suite `444 passed / 3027 assertions`; full Vitest `129 passed / 45 files`; typecheck, ESLint, Prettier (touched files), Pint clean; `npm run build` clean. Browser E2E passed (create/search/edit/delete, AR RTL, zero console errors).
- Skipped: redemption endpoint (no storefront). Risk: coupon code uniqueness follows MySQL collation (case-insensitive).
