---
name: hilwa-design
description: Design source of truth for the Hilwa React dashboard — palette, type, spacing, states, charts and the anti-slop review. Use when building, styling, restyling or reviewing any dashboard UI, when turning a Figma node into components, when choosing a color or token, or when a screen looks generic or AI-generated.
---

# Hilwa dashboard design

The target is a screen that could only have come from our Figma file — not a template that happens to compile.

**Precedence:** `AGENTS.md` §11 (architecture, stack) → `docs/design-tokens.md` (values) → this skill (craft) → the Figma node (pixels).
If two of these disagree, **stop and ask**. Never resolve a conflict by inventing something.

## Six non-negotiables

1. **No raw color.** Only semantic utilities (`bg-surface`, `text-muted`, `border-subtle`, `bg-primary`). A hex, `rgb()`, `hsl()` or a Tailwind palette class (`bg-slate-50`, `text-blue-600`) in a component is a review failure.
2. **Look before you build.** Screenshot the node, open the image, then write JSX. Never code from a written description of a design.
3. **Reuse before create.** Search `components/ui` and the domain folder first. A near-duplicate component or a second primary button is a defect.
4. **The server owns the data.** Typed props in, `useForm`/`router` out. No mock numbers, no invented fields, no client-side source of truth.
5. **Every screen ships its states** — loading (skeleton with the same layout), empty (one line + one action), error (what failed + retry). The Figma usually shows only the happy path.
6. **Missing design → reuse our patterns and record the gap.** Never invent a new color, radius, font, shadow or layout language.

## Workflow

### 1. Read the design

Follow `references/figma-workflow.md`. Output of this step, written down before any JSX:

- the node screenshot, looked at;
- a list of every block on the page, in order;
- every color / size / radius / spacing / shadow value the node uses.

### 2. Inventory before JSX

- Map each block to an existing `components/ui` primitive, or mark it `new: <name>` with a one-line reason.
- Map each value to a token. **A value with no token is either a new token or a mistake** — decide now, not inline.
- Name the states the screen needs. If a state is not in the design, use the pattern from `references/design-language.md` and list it as a gap.

### 3. Build with tokens

- Semantic classes only; `cn()` for conditional classes; CVA for variants; no `style={{}}` except computed geometry (bar width, chart coordinates, progress).
- Arbitrary values (`p-[18px]`, `text-[13px]`) are allowed only when copied from the node and used **once**; twice means it belongs in the theme.
- One `<h1>` per page; document title through Inertia's `title`.
- Icons: `lucide-react`, one set, `currentColor`, 16/18/20 px. Never emoji, never a second icon set, never an exported SVG except a brand mark.

### 4. Respect the backend contract

| The design shows | What you do |
|---|---|
| A field the controller does not return | Stop. Add it to the service result and the typed props. Never fake it in TypeScript. |
| A filter, sort or page size | Query string + server-side validation; `router.get` with `preserveState`, `preserveScroll`, `replace`. |
| A number like `1,248` | Format the real value with `Intl.*` in the shared locale and currency. Never hardcode a formatted number. |
| A status, tone or enum value | Use the PHP enum / seeded values. Do not add a value the backend cannot store. |
| A "save" that only changes local state | A real mutation through `useForm` to the named route; the redirect and fresh props are the sync. |
| A dependent select | `axios` on an existing AJAX route (`state-cities`, `city-zones`, `attribute-values`, `unit-languages`, …). Never fetch page data. |
| A permission-gated action | `can('view_x')` from shared props, with the **exact seeded name**. Hiding is UX; the controller constructor middleware is the gate. |

**Vocabulary must match the domain.** Renaming a concept in the UI is a bug, because it desynchronises the screen from the backend and from the translations:

| Backend concept | Say | Not |
|---|---|---|
| `Attribute` + `AttributeValue` | Attribute, Value | Option, Variant group |
| `Store` | Store | Branch, Shop |
| `Timeslot` | Timeslot | Shift, Slot |
| `State` → `City` → `Zone` | State, City, Zone | Region, Area |
| `User` with `type` customer/driver | Customer, Driver | Client, Courier |
| `Admin` (the Users page) | User | Member, Staff |

**Never change URLs, route names, validation rules, flash keys or permission names to fit a design.** The design bends to the backend, not the reverse.

### 5. Self-review before claiming done

- Slop pass against `references/slop-blocklist.md`.
- Side-by-side with the node at 1440 px; then 360 px; then `locale: 'ar'` with `dir="rtl"`.
- Keyboard-only pass: tab order, visible focus, Escape closes overlays, focus returns.
- Grep gate (must return nothing; the directory exists from Phase 0):

```bash
grep -rnE --include='*.tsx' --include='*.ts' \
  "bg-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}|#[0-9a-fA-F]{3,8}\b|rgba?\(|bg-gradient|backdrop-blur|shadow-(xl|2xl)|rounded-(2xl|3xl)" \
  resources/js/dashboard

grep -rnE --include='*.tsx' --include='*.ts' "console\.log|style=\{\{|window\.(confirm|alert|prompt)" resources/js/dashboard
```

- Every deviation from the node written down with a reason.

## Blocking review gate

A UI change is **not done** if any of these is true:

- a raw color, a second primary, or more than two accent hues on one screen;
- more than two font weights, or a font family not in the tokens;
- radius above 12 px outside pills and avatars;
- a hardcoded font family, size or shadow;
- emoji as an icon;
- invented data, or a section that reads well only with perfect data;
- a missing loading / empty / error state;
- an unrecorded deviation from the Figma node;
- text below WCAG AA contrast.

## References

| File | Read it when |
|---|---|
| `references/design-language.md` | Choosing any color, type size, spacing, radius, shadow, chart style or state. |
| `references/slop-blocklist.md` | Writing or reviewing UI — the concrete "looks AI-generated" patterns and their fixes. |
| `references/figma-workflow.md` | Before touching a Figma node, and when comparing the build to the design. |

`AGENTS.md` §11 remains the law for stack, file layout, testing and i18n. This skill adds the design craft on top; it never overrides §11.
