# AGENTS.md — Development Rules for hilwa_e-commerce

> This file is the **single source of truth** for every AI agent (and human) working on this project.
> If a rule here conflicts with old code in the repo, **the rule wins** — old code is legacy scheduled for refactoring.
> Read this file fully before writing or changing any code.

---

## 1. Project Snapshot

| Item | Value |
|---|---|
| Framework | Laravel 10.x on PHP 8.1 |
| Frontend | Blade + Bootstrap (Breeze auth), dashboard under `app/Http/Controllers/Dashboard` |
| Languages | en / ar via `mcamara/laravel-localization` and `spatie/laravel-translatable` |
| Auth & roles | Sanctum + `spatie/laravel-permission` |
| Notifications UI | `realrashid/sweet-alert` (flash keys: `add-success`, `edit-success`, `delete-success`) |

### ⚠️ Version policy (non-negotiable)

- **Do NOT upgrade** Laravel, PHP, or any package version. The app stays on its current versions.
- No framework rewrites, no "modernize" PRs that change the stack. Behavior and versions stay put; only code structure changes.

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

1. **Read before writing**: the controller, service, repository, and request of the domain you're touching.
2. Check the current branch — refactor work only on `refactor/*` branches, never directly on `main`.
3. Make the smallest correct change that satisfies Section 2's layering.
4. **Verify before claiming done**: run `php artisan test` when tests cover the area; otherwise at minimum `php artisan route:list`, `php artisan migrate:status` (read-only check), and `vendor/bin/pint --test` on touched files. Report the evidence.
5. Finish the report with: what changed, which rules it satisfies, and which legacy violations remain nearby.

### Lessons learned during the service-layer refactor

- Cross-field array checks belong in `withValidator()`. A failed plain POST redirects back with errors (302), so tests assert `assertRedirect()->assertSessionHasErrors(...)`, not `assertUnprocessable()`.
- MySQL enum columns (for example `stock_status`) reject integer fixtures — use the string form (`'0'`) in tests and payloads.
- Guarded attributes (for example `password` on `User`) must be written with `forceFill()` in repositories; plain assignment silently drops them.
- Delete old uploaded files only after the new row is persisted, so a failed write cannot destroy the only copy.
- Pin broken legacy relations (for example `relatedProducts`, `childCategories`) with raw pivot-row assertions. Fixing them is a separate behavior change, not part of a behavior-preserving refactor.
- Dynamic form keys (for example `old_variant_image{id}`) cannot be enumerated in `$request->only()`; pass `$request->all()` (an array, never the Request object) to the service and keep validation in the FormRequest.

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
