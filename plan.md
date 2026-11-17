# Hilwa E-Commerce Refactor — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the entire dashboard codebase into the strict `Request → Controller → Service → Repository → Model` architecture defined in `AGENTS.md`, with zero behavior change.

**Architecture:** One refactor pass per domain (16 domains), each producing: a domain-specific repository interface, a service owning all business logic, a pure data-access repository, a validation-only FormRequest, and a tiny controller. Cross-cutting concerns (image handling, auth attempts, geocoding) become services first, then every domain migrates onto them.

**Tech Stack:** Laravel 10.x / PHP 8.1 (frozen — no upgrades), Blade + Bootstrap, Spatie permissions, Spatie translatable, PHPUnit.

**Spec:** [`AGENTS.md`](./AGENTS.md) — the rules every task must satisfy. This plan implements it; read both.

---

## Global Constraints

These apply to **every task** in this plan (from AGENTS.md, binding):

- Do NOT upgrade Laravel, PHP, or any package. Stack stays frozen.
- Services never receive `Illuminate\Http\Request` — arrays/ids only.
- Repositories never receive `Request`, never upload files, never return redirects.
- FormRequests contain only `authorize()`, `rules()`, `messages()`, `attributes()` (+ `withValidator()` for cross-field validation, allowed by plan amendment in T21).
- Every public service method: try/catch → log with context → rethrow or convert to a meaningful exception. Never swallow.
- Multi-step writes wrapped in `DB::transaction` inside the service.
- Controllers: inject request, call one service method, return response. No try/catch in controllers.
- **Behavior preserved exactly**: same routes, route names, redirects, flash keys (`add-success`, `edit-success`, `delete-success`), translations (en/ar), file paths (`img/*`), permission middleware, AJAX response shapes.
- One domain per commit, Conventional Commits (`refactor(unit): ...`).
- Run `vendor/bin/pint` on touched files before finishing any task.
- No `dd()`, `dump()`, empty catch blocks.

## Review Focus

The failure modes most likely to bite during this refactor, and the test that pins each one:

1. **File uploads silently broken or re-pathed** — a reasonable person expects an uploaded product/driver/admin/customer image to land at the same `img/*` path with the DB value updated. → Pinned by upload assertions in T13, T16, T18, T19 (assert `file_exists` at old path + DB column value).
2. **Translations lost (en/ar)** — every translatable write must store both locales (`setTranslation`). → Pinned by two-locale assertions in T03, T08, T10, T11, T19.
3. **Admin role sync dropped** — updating an admin without a password must not wipe `model_has_roles`; with a password/roles change it must re-sync. → Pinned by T13 test.
4. **AJAX endpoint response shapes changed** — `state-cities/{id}`, `city-zones/{id}`, `attribute-values/{id}`, `unit-languages`, `store-languages`, `category-languages`, `attribute-languages`, `check-email`, `check-mobile`, `check-code`, `lookup-location` are consumed by the dashboard's JS; their JSON keys and status codes must not change. → Pinned by shape assertions in T04, T05, T08, T10, T11, T13, T18.
5. **Redirect/flash regressions** — every successful write must land on the same route with the same flash key; failures must show the same error behavior. → Pinned by `assertRedirect` + `assertSessionHas` in every domain test.

---

## Current-State Audit (what we're fixing)

| Legacy violation | Where | Fix in |
|---|---|---|
| Business logic in controller (293 lines, geocoding, uploads) | `CustomerController` | T18 |
| `run($id)` doing DB writes + uploads + redirect inside a FormRequest | `app/Http/Requests/Driver/UpdateRequest.php` | T16 |
| Repositories accepting `Request` / uploading files / hashing | all 19 repositories, worst: `ProductRepository` (331 l) | per-domain tasks |
| Repository returning `redirect()->back()->withErrors()` | `TimeslotRepository::update`, private `hasEqualArrayCount` | T07 |
| `authenticate()` / `ensureIsNotRateLimited()` inside login FormRequests | `Auth/LoginRequest`, `Auth/AdminLoginRequest` | T15 |
| `AttachmentTrait` used in requests, controllers, repositories | 12+ files | T02 (service), T20 (delete trait) |
| Generic `BasicRepositoryInterface` with `create($request)` | `app/Interfaces/` | per-domain tasks, deleted T20 |
| No interface bindings | `AppServiceProvider` | per-domain tasks |
| No domain tests; sqlite test DB commented out in `phpunit.xml` | `phpunit.xml`, `tests/` | T01 |
| Duplicate helpers in controller + repo (`hasEqualArrayCount`) | `CustomerController`, `TimeslotRepository` | T07, T18 |
| `UserRepository` operates on `Admin` model (naming lie) | `app/Repositories/UserRepository.php` | T13 |

---

## Canonical Domain Recipe

Every domain task (T03–T19) follows these exact steps. The per-domain task below lists only its **files**, **what logic moves where**, **service signatures**, and **domain gotchas** — the steps are identical each time:

- [ ] **Step 1 — Baseline tests:** Create `tests/Feature/Dashboard/{Domain}Test.php` covering: index (200 + permission), store (DB row + redirect + flash key), update, destroy, plus the domain's Review Focus items. Run against the OLD code.
  Run: `php artisan test --filter={Domain}Test` → Expected: **PASS** (this proves the tests capture current behavior).
- [ ] **Step 2 — Interface:** Create `app/Interfaces/{Domain}RepositoryInterface.php` — domain-specific methods, arrays/ids only, PHPDoc on each method.
- [ ] **Step 3 — Service:** Create `app/Services/{Domain}Service.php` — move ALL business logic here from controller + repository. Constructor-inject repository interfaces (+ other services needed). Every public method: try/catch → `Log::error` with context → rethrow. Multi-step writes in `DB::transaction`. Signatures as specified in the domain task.
- [ ] **Step 4 — Repository:** Rewrite `app/Repositories/{Domain}Repository.php` — implements the new interface, pure Eloquent data access only, accepts arrays/ids, returns models/collections/bool. Delete all business logic, uploads, Request hints.
- [ ] **Step 5 — Request:** Strip the domain's FormRequest(s) to `authorize()`, `rules()`, `messages()`, `attributes()` only. Move any array-shape checks into `rules()` / `withValidator()`. Delete methods like `run()`.
- [ ] **Step 6 — Controller:** Slim to the canonical shape: inject the service, `$service->method($request->validated())` or explicit ids, return the SAME view/redirect/flash. Keep `permission:` middleware exactly as-is. Form lookups (`create`/`edit`) come from the domain service.
- [ ] **Step 7 — Binding:** Register `{Domain}RepositoryInterface => {Domain}Repository` in `AppServiceProvider::register()`.
- [ ] **Step 8 — Tests still green:** Run: `php artisan test --filter={Domain}Test` → Expected: **PASS** (behavior unchanged).
- [ ] **Step 9 — Static checks:** Run: `vendor/bin/pint app --dirty` and `php artisan route:list` (route names/URIs unchanged vs baseline).
- [ ] **Step 10 — Commit:** `git add -A && git commit -m "refactor({domain}): extract {Domain}Service, purify repository, validation-only requests"`

---

## Phase 0 — Safety Net & Cross-Cutting Services

### T01: Test infrastructure + behavior baseline

**Files:**
- Modify: `phpunit.xml`
- Create: `tests/Concerns/ActingAsAdmin.php`
- Create: `tests/Feature/Dashboard/SmokeTest.php`

**Interfaces:**
- Produces: trait `Tests\Concerns\ActingAsAdmin` with `actingAsAdmin(array $permissions): \App\Models\Admin` — creates an `Admin`, a Spatie role holding exactly `$permissions`, assigns the role, and authenticates on the `admin` guard. Every domain test consumes this.

- [ ] **Step 1:** Uncomment `DB_CONNECTION=sqlite` / `DB_DATABASE=:memory:` in `phpunit.xml`. Run `php artisan test`. If migrations fail on sqlite (MySQL-specific columns), fall back instead: create `.env.testing` with `DB_DATABASE=hilwa_test` (MySQL test schema, no `.env` edits) and record the choice in this task's commit message.
- [ ] **Step 2:** Create the `ActingAsAdmin` trait (signature above).
- [ ] **Step 3:** Create `SmokeTest`: an admin with `permission:view_unit` hits `GET /admin/units` expecting 200; an admin without it expects 403. This proves auth + Spatie + refresh-database all work in tests.
- [ ] **Step 4:** Run `php artisan test` → Expected: PASS (Breeze tests + SmokeTest).
- [ ] **Step 5:** Snapshot current behavior: `php artisan route:list > /tmp/route-baseline.txt` (untracked; used by T21 diff).
- [ ] **Step 6:** Commit: `test: enable in-memory test DB, add ActingAsAdmin concern and dashboard smoke test`

### T02: ImageService (replace AttachmentTrait everywhere, gradually)

**Files:**
- Create: `app/Services/ImageService.php`
- Create: `app/Interfaces/ImageServiceInterface.php`
- Modify: `app/Providers/AppServiceProvider.php`
- Keep: `app/Traits/AttachmentTrait.php` (stays until T20 — other untouched code still uses it)

**Interfaces:**
- Produces: `App\Contracts via App\Interfaces\ImageServiceInterface`:
  - `save(UploadedFile $file, string $path): string` (returns stored filename; replicates `save_attachment` naming: `time() . rand(10,1000) . '.' . ext`)
  - `delete(string $relativePath): bool` (replicates `delete_attachment` — unlink if exists, no exception on missing)
  - `isImage(string $fileName): bool` (same extension list as trait)

- [ ] **Step 1:** Unit test `tests/Unit/ImageServiceTest.php`: save returns filename and places file under given path (use `Storage::fake()`-style temp dir or `sys_get_temp_dir()`); delete removes it; delete on missing file returns false without throwing. Run → FAIL.
- [ ] **Step 2:** Implement `ImageService` + interface + binding in `AppServiceProvider`.
- [ ] **Step 3:** Run test → PASS. `vendor/bin/pint app/Services/ImageService.php`.
- [ ] **Step 4:** Commit: `feat: add ImageService encapsulating attachment handling`

---

## Phase 1 — Simple Domains (establish the pattern)

### T03: Unit

**Files:**
- Modify: `app/Http/Controllers/Dashboard/UnitController.php`, `app/Repositories/UnitRepository.php`, `app/Http/Requests/Unit/StoreRequest.php`, `app/Http/Requests/Unit/UpdateRequest.php`
- Create: `app/Services/UnitService.php`, `app/Interfaces/UnitRepositoryInterface.php`, `tests/Feature/Dashboard/UnitTest.php`

**Service signatures:**
- `list(): Collection`, `find(int $id): Unit`, `create(array $data): Unit`, `update(int $id, array $data): Unit`, `delete(int $id): bool`
- `languagesForUnit(int $languageId, int $unitId): mixed` — AJAX `unit-languages/{langId}/{unitId}`; response shape unchanged.

**Gotchas:** Unit is Spatie-translatable — test asserts both `en` and `ar` translations persist (Review Focus #2). First domain = the worked example for every later task.

### T04: State

**Files:**
- Modify: `app/Http/Controllers/Dashboard/StateController.php`, `app/Repositories/StateRepository.php`
- Create: `app/Services/StateService.php`, `app/Interfaces/StateRepositoryInterface.php`, `app/Http/Requests/StateRequest.php` (new — formalize whatever inline validation the controller does today), `tests/Feature/Dashboard/StateTest.php`

**Service signatures:** `list(): Collection`, `find(int $id): State`, `create(array $data): State`, `update(int $id, array $data): State`, `delete(int $id): bool`, `citiesForState(int $stateId): mixed` — AJAX `state-cities/{id}`.

### T05: City

**Files:**
- Modify: `app/Http/Controllers/Dashboard/CityController.php`, `app/Repositories/CityRepository.php`, `app/Http/Requests/CityRequest.php`
- Create: `app/Services/CityService.php`, `app/Interfaces/CityRepositoryInterface.php`, `tests/Feature/Dashboard/CityTest.php`

**Service signatures:** canonical five + `zonesForCity(int $cityId): mixed` — AJAX `city-zones/{id}`.

### T06: Zone

**Files:**
- Modify: `app/Http/Controllers/Dashboard/ZoneController.php`, `app/Repositories/ZoneRepository.php`, `app/Http/Requests/ZoneRequest.php`
- Create: `app/Services/ZoneService.php`, `app/Interfaces/ZoneRepositoryInterface.php`, `tests/Feature/Dashboard/ZoneTest.php`

**Service signatures:** canonical five only.

### T07: Timeslot (+ Day)

**Files:**
- Modify: `app/Http/Controllers/Dashboard/TimeslotController.php`, `app/Repositories/TimeslotRepository.php`, `app/Http/Requests/Timeslot/StoreRequest.php`, `app/Http/Requests/Timeslot/UpdateRequest.php`
- Create: `app/Services/TimeslotService.php`, `app/Interfaces/TimeslotRepositoryInterface.php`, `tests/Feature/Dashboard/TimeslotTest.php`

**Gotchas:**
- `TimeslotRepository::update` currently returns `redirect()->back()->withErrors(...)` — the repository's `hasEqualArrayCount` check moves into the FormRequests (`withValidator()` comparing field counts). Repository returns data only.
- Timeslot+Day writes happen together → service wraps both in `DB::transaction`.

---

## Phase 2 — Catalog Domains

### T08: Attribute (+ AJAX values & languages)

**Files:**
- Modify: `app/Http/Controllers/Dashboard/AttributeController.php`, `app/Repositories/AttributeRepository.php`, `app/Http/Requests/AttributeRequest.php`
- Create: `app/Services/AttributeService.php`, `app/Interfaces/AttributeRepositoryInterface.php`, `tests/Feature/Dashboard/AttributeTest.php`

**Service signatures:** canonical five + `valuesForAttribute(int $attributeId): mixed` (AJAX `attribute-values/{id}`) + `languagesForAttribute(int $languageId, int $storeId): mixed` (AJAX `attribute-languages/{langId}/{storeId}` — note the route param is named storeId; keep behavior identical).

**Gotchas:** translatable — two-locale assertion required.

### T09: AttributeValue

**Files:**
- Modify: `app/Http/Controllers/Dashboard/AttributeValueController.php`, `app/Repositories/AttributeValueRepository.php`, `app/Http/Requests/AttributeValueRequest.php`
- Create: `app/Services/AttributeValueService.php`, `app/Interfaces/AttributeValueRepositoryInterface.php`, `tests/Feature/Dashboard/AttributeValueTest.php`

### T10: Store

**Files:**
- Modify: `app/Http/Controllers/Dashboard/StoreController.php`, `app/Repositories/StoreRepository.php`, `app/Http/Requests/StoreRequest.php`
- Create: `app/Services/StoreService.php`, `app/Interfaces/StoreRepositoryInterface.php`, `tests/Feature/Dashboard/StoreTest.php`

**Service signatures:** canonical five + `languagesForStore(int $languageId, int $storeId): mixed` (AJAX `store-languages/{langId}/{storeId}`). Translatable → two-locale assertion.

### T11: Category

**Files:**
- Modify: `app/Http/Controllers/Dashboard/CategoryController.php`, `app/Repositories/CategoryRepository.php`, `app/Http/Requests/CategoryRequest.php`
- Create: `app/Services/CategoryService.php`, `app/Interfaces/CategoryRepositoryInterface.php`, `tests/Feature/Dashboard/CategoryTest.php`

**Gotchas:** nested children (`createChild` route `categories/create/child/category/{id}` preserved), translatable, AJAX `category-languages/{langId}/{categoryId}` → `languagesForCategory(int $languageId, int $categoryId): mixed`.

---

## Phase 3 — Access Control Domains

### T12: Role

**Files:**
- Modify: `app/Http/Controllers/Dashboard/RoleController.php`, `app/Repositories/RoleRepository.php`, `app/Http/Requests/RoleRequest.php`
- Create: `app/Services/RoleService.php`, `app/Interfaces/RoleRepositoryInterface.php`, `tests/Feature/Dashboard/RoleTest.php`

**Gotchas:**
- `getPermissions`/`getMethods`/`getModels` (currently duplicated between controller and repository) consolidate into `RoleService::permissionMetadata(): array`, `methods(): array`, `models(): array` — one source of truth.
- `destroy` currently reads `$request->id` (not the route param) — keep the wire behavior identical.

### T13: Admin (currently "User" domain)

**Files:**
- Modify: `app/Http/Controllers/Dashboard/AdminController.php`, `app/Http/Requests/User/StoreRequest.php`, `app/Http/Requests/User/UpdateRequest.php`
- Create: `app/Services/AdminService.php`, `app/Interfaces/AdminRepositoryInterface.php`, `app/Repositories/AdminRepository.php` (from `UserRepository`), `tests/Feature/Dashboard/AdminTest.php`
- Delete: `app/Repositories/UserRepository.php` (same commit — naming lie fixed)

**Service signatures:**
- canonical five (operating on `Admin`)
- `emailExists(string $email): bool`, `mobileExists(string $mobile): bool`, `codeExists(string $code): bool` — backing the `check-email`/`check-mobile`/`check-code` AJAX routes (response shape unchanged).
- `create(array $data, ?UploadedFile $image): Admin`, `update(int $id, array $data, ?UploadedFile $image): Admin` — hashing, role assignment/sync, and image handling all inside the service.

**Gotchas (Review Focus #1 + #3):**
- Image via `ImageService`, same paths `img/admins`, `default.png` fallback preserved.
- Role sync: `DB::table('model_has_roles')` delete + `assignRole` inside `DB::transaction`; updating without password must NOT touch roles (test pins this); upload test asserts file lands in `img/admins`.

---

## Phase 4 — People Domains

### T14: Profile

**Files:**
- Modify: `app/Http/Controllers/Dashboard/ProfileController.php`, `app/Http/Requests/ProfileUpdateRequest.php`
- Create: `app/Services/ProfileService.php`, `tests/Feature/Dashboard/ProfileUpdateTest.php`

**Service signatures:** `update(int $adminId, array $data): Admin` (password check + hash via service; `current_password` verification inside try/catch → meaningful exception on mismatch).

### T15: Auth (login requests → AuthService)

**Files:**
- Modify: `app/Http/Requests/Auth/LoginRequest.php`, `app/Http/Requests/Auth/AdminLoginRequest.php`, controllers in `app/Http/Controllers/Auth/*` and `app/Http/Controllers/Dashboard/Auth/*` that call `$request->authenticate()`
- Create: `app/Services/AuthService.php`, `tests/Feature/Dashboard/AdminLoginTest.php`
- Keep: Breeze test suite green (`tests/Feature/Auth/*`)

**Service signatures:**
- `attempt(string $guard, array $credentials): ?Authenticatable` (wraps `Auth::guard($guard)->attempt`)
- `ensureNotRateLimited(array $credentials, string $guard): void` (moves `ensureIsNotRateLimited` + `throttleKey` logic here)

**Gotchas:**
- FormRequests keep ONLY `rules()`/`messages()`/`authorize()`.
- Login controllers call the service, preserving Breeze's redirect behavior (`intended()`), session regeneration, and rate-limit lockout events exactly.
- Do not touch `routes/auth.php` / `admin_auth.php` wiring.

### T16: Driver

**Files:**
- Modify: `app/Http/Controllers/Dashboard/DriverController.php`, `app/Repositories/DriverRepository.php`, `app/Http/Requests/Driver/StoreRequest.php`
- Create: `app/Services/DriverService.php`, `app/Interfaces/DriverRepositoryInterface.php`, `tests/Feature/Dashboard/DriverTest.php`
- **Delete `run($id)` from `app/Http/Requests/Driver/UpdateRequest.php`** — the flagship violation.

**Service signatures:** canonical five on `User`/driver model + image handling (`img/drivers`, `default.png` fallback — upload test pins path, Review Focus #1).

**Gotchas:** `UpdateRequest` currently uses `AttachmentTrait` + `Hash` + `User::find` — all three removed; driver updates flow: controller → `DriverService::update(int $id, array $data, ?UploadedFile $image)` → repository.

---

## Phase 5 — Settings & The Beast

### T17: Setting (+ ZipCode + StaticSetting)

**Files:**
- Modify: `app/Http/Controllers/Dashboard/SettingController.php`, `app/Repositories/SettingRepository.php`, `app/Http/Requests/SettingRequest.php`, `app/Http/Requests/ZipCodeRequest.php`
- Create: `app/Services/SettingService.php`, `app/Interfaces/SettingRepositoryInterface.php`, `app/Interfaces/ZipCodeRepositoryInterface.php`, `app/Interfaces/StaticSettingRepositoryInterface.php`, `app/Repositories/ZipCodeRepository.php`, `app/Repositories/StaticSettingRepository.php`, `tests/Feature/Dashboard/SettingTest.php`

**Service signatures:**
- Setting: canonical five.
- `addZipCode(array $data): ZipCode` (route `zip-codes.store`), `updateStaticSettings(array $flags): StaticSetting` (route `staticSetting.update`).

**Gotchas:** one repo per model per AGENTS.md §6 — split zip codes and static settings out of the setting repository in this task.

### T18: Customer + CustomerAddress + GoogleMapService

**Files:**
- Modify: `app/Http/Controllers/Dashboard/CustomerController.php` (293 → ~60 lines), `app/Http/Controllers/Dashboard/CustomerAddressController.php`, `app/Repositories/CustomerRepository.php`, `app/Repositories/CustomerAddressRepository.php`, `app/Repositories/AddressTypeRepository.php`, `app/Http/Requests/Customer/StoreRequest.php`, `app/Http/Requests/Customer/UpdateRequest.php`
- Create: `app/Services/CustomerService.php`, `app/Services/CustomerAddressService.php`, `app/Interfaces/CustomerRepositoryInterface.php`, `app/Interfaces/CustomerAddressRepositoryInterface.php`, `app/Interfaces/AddressTypeRepositoryInterface.php`, `app/Interfaces/GoogleMapServiceInterface.php`, `tests/Feature/Dashboard/CustomerTest.php`

**Service signatures:**
- `CustomerService`: canonical five + `lookupLocation(float $lat, float $lng): array` (route `location`) + `createWithAddresses(array $customerData, array $addresses, ?UploadedFile $image): Customer`.
- `CustomerAddressService`: canonical five on `CustomerAddress`.

**Gotchas (the largest logic move in the plan):**
- Geocode loop (per address: `GoogleMapService::geocode` → city lookup → auto-create State/City → address creation) moves from controller into `CustomerService::createWithAddresses`, inside `DB::transaction`. On missing state, throw a meaningful exception (service), preserving the user-facing error outcome.
- Controller's `hasEqualArrayCount` → FormRequest `withValidator()` (cross-field validation).
- Address fields currently collected in parallel arrays (`latitude[]`, `longitude[]`, ...) — keep the wire format; the service re-groups them.
- Image via `ImageService` (`img/customers`, `default.png` fallback) — upload test pins path.
- `GoogleMapService` consumed via its new interface (bound in provider) so the service layer doesn't hard-couple HTTP.
- AJAX `lookup-location` response shape unchanged.

---

## Phase 6 — The Product

### T19: Product (largest repository: 331 lines)

**Files:**
- Modify: `app/Http/Controllers/Dashboard/ProductController.php` (already thin — mostly rewiring), `app/Repositories/ProductRepository.php` (331 → pure data), `app/Http/Requests/Product/StoreRequest.php`, `app/Http/Requests/Product/UpdateRequest.php`
- Create: `app/Services/ProductService.php`, `app/Interfaces/ProductRepositoryInterface.php`, `tests/Feature/Dashboard/ProductTest.php`

**Service signatures:**
- canonical five + `createWithRelations(array $data): Product` and `updateWithRelations(int $id, array $data): Product` where `$data` carries `images[]` (UploadedFile[]), `discount_type[]`, `discount_value[]`, `discount_date[]`, `cities[]`, featured/variant data exactly as the forms post them today.

**Gotchas (all moved from `ProductRepository`, all inside `DB::transaction`):**
- Translations (`setTranslation` en/ar) — two-locale assertion (Review Focus #2).
- Image loop → `ImageService`, path `img/products/` (upload test pins path, Review Focus #1).
- Discount date parsing: `'X to Y'` string → two `Y-m-d` dates; extract as a private `parseDiscountRange(string $range): array{string,string}` in the service.
- Restricted cities + featured product writes.
- Typo guard: the request field is `spacial_price` (maps to `special_price` column) — preserve the field name, wire format unchanged.

---

## Phase 7 — Close-Out

### T20: Delete deprecated plumbing

**Files:**
- Delete: `app/Interfaces/BasicRepositoryInterface.php`, `app/Traits/AttachmentTrait.php`
- Modify: every file still referencing either (verify first)
- Grep-driven: `grep -rn "AttachmentTrait\|BasicRepositoryInterface" app/` → each hit is either migrated or the file is an orphan to delete.

- [ ] **Step 1:** Migrate any remaining `AttachmentTrait` call sites to `ImageService` (there should be none — T03–T19 cover all).
- [ ] **Step 2:** Grep for `EntityRepository` / `LanguageRepository` usage. Orphans → delete; used ones → give them domain interfaces + bindings.
- [ ] **Step 3:** Run full suite + `php artisan route:list` → PASS / unchanged.
- [ ] **Step 4:** Commit: `refactor: remove BasicRepositoryInterface and AttachmentTrait`

### T21: Documentation update + full verification

**Files:**
- Modify: `AGENTS.md` (Section 3: explicitly allow `withValidator()` for cross-field validation — pure validation, no side effects; record any lessons learned during execution), `CLAUDE.md` summary line if rules changed.

- [ ] **Step 1:** `php artisan test` → full suite PASS. Record output in the task report.
- [ ] **Step 2:** `php artisan route:list` diffed against `/tmp/route-baseline.txt` (T01) → no route/URI/name/middleware changes.
- [ ] **Step 3:** `vendor/bin/pint --test --dirty` → clean.
- [ ] **Step 4:** `grep -rn "use App\\\\Traits\|BasicRepositoryInterface\|->run(" app/` → zero hits.
- [ ] **Step 5:** Update `AGENTS.md` (withValidator amendment + lessons).
- [ ] **Step 6:** Commit: `docs: update rules post-refactor, verification evidence`

### Merge gate (human decision, not a task)

After T21: present branch summary + verification evidence to the owner. Merge to `main` only on explicit approval.

---

## Task Dependency Notes

- T01 → everything (tests + baseline snapshot).
- T02 → T13, T16, T18, T19 (image-handling domains consume `ImageService`).
- T03–T19 are **independent of each other** — order within phases is recommended, not mandatory. Only the canonical recipe is shared.
- T20 must run after all domains (deletes the trait + interface).
- T21 last.
