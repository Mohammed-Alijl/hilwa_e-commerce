# Hilwa E-Commerce Constitution
<!-- Sync Impact Report
     Version change: (none) → 1.0.0
     Modified principles: (initial adoption)
     Added sections: Core Principles (9), Additional Constraints, Development Workflow, Governance
     Removed sections: (none)
     Follow-up TODOs: none — all placeholders resolved from AGENTS.md
-->

## Core Principles

### I. Frozen Stack (NON-NEGOTIABLE)
Laravel, PHP, and every Composer package version MUST stay exactly as installed
(Laravel 10.x / PHP 8.1 line). No upgrades, no framework migrations, no
"modernize the stack" changes. Refactoring changes code structure only — never
versions, never behavior.

### II. Strict Layered Architecture
All code follows one request flow: Route → FormRequest → Controller → Service →
Repository → Model. Each layer has exactly one responsibility: controllers stay
tiny (inject request, call one service method, return response); services own
all business logic and orchestration; repositories own data access only;
models own relationships, casts, and scopes. Services and repositories MUST NOT
accept `Illuminate\Http\Request` — they receive arrays, scalars, or ids.

### III. Validation-Only FormRequests
A FormRequest MAY contain only `authorize()`, `rules()`, `messages()`, and
`attributes()` (plus `withValidator()` for pure cross-field validation). It
MUST NOT touch the database, upload files, hash passwords, dispatch jobs, or
return redirects. Legacy patterns embedding actions in requests (e.g. a
`run($id)` method) MUST be deleted when encountered.

### IV. Service-Layer Business Logic & Error Handling (NON-NEGOTIABLE)
Every public service method wraps its body in try/catch: catch → log with
context → rethrow or convert to a meaningful exception. Silent swallowing and
empty catch blocks are forbidden. Multi-step writes MUST run inside
`DB::transaction` in the service. Image/file handling is a service concern.

### V. Pure Data-Access Repositories
Repositories accept plain arrays/ids, return models/collections/bool, and MUST
NOT contain business rules, file uploads, redirects, or flash messages. Each
repository implements a small domain-specific interface bound in
`AppServiceProvider`; the generic `BasicRepositoryInterface` has been removed.

### VI. Behavior Preservation (NON-NEGOTIABLE)
Refactoring MUST NOT change observable behavior: same routes and route names,
same validation messages, same flash keys (`add-success`, `edit-success`,
`delete-success`), same translations (en/ar), same file paths (`img/*`), same
permission middleware, same AJAX response shapes. Baseline tests written
against the old code MUST pass unchanged against the new code.

### VII. Test-Proven Changes
Every refactor task starts by writing tests that capture current behavior
against the old code, then proves those tests still pass after the refactor.
Work is verified with `php artisan test` (or, where no tests exist, at minimum
`php artisan route:list` diff and `vendor/bin/pint --test`) before completion
is claimed. Evidence before assertions, always.

### VIII. SOLID & Clean Code
Single responsibility per class; small domain-specific interfaces; depend on
interfaces bound in the service provider; no boolean-flag method stuffing.
Meaningful names, early returns, methods under ~30 lines, no dead code, no
commented-out blocks, no `dd()`/`dump()` in committed code. `vendor/bin/pint`
runs on touched files before finishing any task.

### IX. Disciplined Delivery
Refactor work happens on `refactor/*` branches only — never directly on
`main`. One domain per commit with Conventional Commit messages. New code
follows this constitution even where surrounding legacy code does not; when a
legacy file is touched for a real change, its violations are fixed in the same
commit.

## Additional Constraints

- **Stack**: Laravel 10.14 / PHP 8.1+, Blade + Bootstrap dashboard, Sanctum,
  Spatie permissions, Spatie translatable (en/ar), Sweet Alert flash UI.
- **Security**: validation at every trust boundary is never cut; CSRF,
  permission middleware (`permission:view_*` etc.), and auth guards are
  preserved exactly during refactoring.
- **Translations**: all user-facing strings stay in `lang/` files; translatable
  models MUST write both `en` and `ar` locales via `setTranslation`.
- **Files**: uploads keep existing paths (`img/products/`, `img/admins`,
  `img/drivers`, `img/customers`) and the `default.png` fallback convention.

## Development Workflow

- **Spec-driven**: all new development and the ongoing refactor run through
  Spec Kit (`/speckit.specify` → `clarify` → `plan` → `tasks` → `analyze` →
  `implement` → `converge`), with `AGENTS.md` as the detailed rulebook.
- **Branching**: feature/refactor branches off `main`; human approval gates
  every merge to `main`.
- **Commits**: Conventional Commits, one domain (or one task) per commit.
- **Quality gates**: per-domain baseline tests → refactor → tests still green;
  `pint` clean; route-list diff clean; no `dd()`/dead code.
- **Review**: every task ends with a report — what changed, which principles
  it satisfies, which legacy violations remain nearby.

## Governance

- This constitution supersedes ad-hoc practices; `AGENTS.md` is its detailed
  elaboration and both win over legacy code patterns.
- Amendments: document the change in the constitution, bump the version
  (MAJOR = principle removal/redefinition, MINOR = new principle/section,
  PATCH = clarification), update `Last Amended`, and record the rationale in
  the commit message.
- Compliance review: every refactored file is checked against Sections
  Core Principles I–IX before its commit is accepted.

**Version**: 1.0.0 | **Ratified**: 2026-11-17 | **Last Amended**: 2026-11-17
