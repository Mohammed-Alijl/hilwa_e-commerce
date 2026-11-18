# CLAUDE.md — hilwa_e-commerce

All development rules for this project live in **[AGENTS.md](./AGENTS.md)** — read and follow it fully before writing or changing any code.

## Quick summary (details in AGENTS.md — it wins on any conflict)

- **Stack**: Laravel 10 / PHP 8.1 — **do not upgrade anything**.
- **Architecture**: Route → FormRequest (validation only) → Controller (tiny) → Service (business logic) → Repository (data access) → Model.
- **FormRequests**: only `authorize()`, `rules()`, `messages()`, `attributes()`, `withValidator()` (cross-field validation only). No DB writes, no uploads, no redirects — the old `run($id)` pattern is banned.
- **Controllers**: inject request, call one service method with `validated()` data, return response. No business logic, no try/catch.
- **Services**: own all business logic in `app/Services/`, wrap every public method in try/catch (log → rethrow/convert), use `DB::transaction` for multi-step writes, never accept HTTP `Request`.
- **Repositories**: pure Eloquent data access, accept arrays/ids — never `Request`. The generic `BasicRepositoryInterface` has been removed.
- **SOLID + clean code** always; no `dd()`; run `vendor/bin/pint` on touched files.
- **Workflow**: refactor on `refactor/*` branches, one domain per commit, preserve behavior exactly, verify (`php artisan test` / `route:list` / `pint --test`) before claiming done.
