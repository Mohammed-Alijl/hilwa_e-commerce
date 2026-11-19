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
- **Workflow**: refactor on `refactor/*` branches, dashboard on `feat/dashboard-*` branches, one domain per commit, preserve behavior exactly, verify before claiming done.

## React dashboard (full rules in AGENTS.md §11)

- **Stack**: React 18 + TypeScript (strict) + Inertia.js **v2** + Vite 4 + Tailwind 3. No separate SPA, no REST API, no React Router. Inertia v3 is incompatible (needs PHP 8.2 + Laravel 11.35).
- **Source**: `resources/js/dashboard/` — `pages/` (Inertia components), `layouts/`, `components/ui/` (dumb, reusable), `components/<domain>/`, `hooks/`, `lib/`, `types/`, `lang/`. No barrel files.
- **Data flow**: Laravel route → FormRequest → Controller → Service → Repository, then `Inertia::render('Dashboard/…', $props)`. Page data comes from props only — no `useEffect` fetching, no React Query/SWR, no global store.
- **Routing**: named Laravel routes through Ziggy `route('products.edit', id)`. Keep the existing URL, route name, `auth:admin` guard and permission middleware when migrating a page.
- **Forms**: Inertia `useForm` + FormRequest. Server validation is the only source of truth; bind `errors` to inputs, disable while `processing`, uploads use `forceFormData`.
- **Security**: share only whitelisted admin data, permissions, locale and flash via `HandleInertiaRequests`. Never pass raw models or secrets. Hiding UI by permission is not authorization.
- **Design**: [Figma — E-commerce](https://www.figma.com/design/Cnh7sFCSJuouecdVp03Lfk/E-commerce) is the visual source of truth. Map Figma variables to Tailwind tokens; no raw hex, no Bootstrap/MUI inside React. All strings in `lang/en.json` + `lang/ar.json`; RTL via logical utilities.
- **Verification**: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, plus `assertInertia` feature tests for every page and mutation.
- **Migration**: route by route; the Blade page stays until the React page reaches parity and tests pass. Delete the Blade view only then — no dual implementations, no feature flags.
