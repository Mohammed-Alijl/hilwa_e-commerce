# Design language

The dashboard is **light, quiet and teal-accented**. White surfaces dominate; colour is a signal, not decoration.

## Palette

Measured from the Figma export `01 · Dashboard · English` (node `2:43`, 1440×900) on 2026-11-19 by flat-pixel count, so the hexes are the file's real fills, not approximations. The **roles** below are the observed pattern; Task 1.1 confirms them in `docs/design-tokens.md` and `resources/css/dashboard.css`.

| Token | Hex | Share of the frame | Use |
|---|---|---|---|
| `--background` | `#f5f8fa` | 20% | App canvas behind cards |
| `--surface` | `#ffffff` | 68% | Cards, tables, modals, sidebar |
| `--surface-muted` | `#f7f9fb` | 2% | Table header, inset panels, hover fill |
| `--border` | `#e4ebf0` | <1% | Every hairline: cards, table rows, inputs, dividers |
| `--foreground` | `#102e3c` | <1% | Headings, primary text, logo |
| `--muted-foreground` | `#68818e` | <1% | Secondary text, axis labels, table meta (`#405b6b` is a darker muted also present — confirm in 1.1) |
| `--primary` | `#087f8c` | <1% | Primary action, active nav, links, chart series 1 |
| `--ring` | `#087f8c` | — | Focus ring |
| `--primary-foreground` | `#ffffff` | — | Text on primary |
| `--accent` | `#e6f5f4` | <1% | Selected row, active nav pill, primary tint |
| `--warning` | `#e5b051` | <1% | Warning tone only |
| `--warning-soft` | `#fff4dd` | <1% | Warning badge fill |

Darker teals `#20677d` and `#0b8997` also appear (pressed state / second chart series). Treat them as the ramp, not as new primaries.

**Tailwind mapping:** `--border` → `border-subtle`, `--muted-foreground` → `text-muted`, everything else `bg-<token>` / `text-<token>` (`bg-surface-muted`, `text-foreground`, `bg-primary`, …). Utilities are the contract; the variable name is an implementation detail.

**Ratio rule:** white and near-white are ~88% of the frame, teal ~1%, amber under 1%. If a screen feels colourful, it is wrong — go back to the palette.

### Gaps — do not invent these

The Figma file is unfinished. These do **not** exist in the sampled palette, so an agent that "just picks a nice one" is guessing:

- **Font family.** Not yet recorded. Task 1.1 reads it from the node. Until then UI work is blocked; never substitute Inter/Roboto silently.
- **Success and danger hues.** Only amber is defined. Do not add green/red until the node shows them; use neutral + warning and record the gap.
- **Seven order-status colours** (the donut). Sample them from that node in Task 4.6 — no rainbow invention.
- **Dark mode.** Not designed. Do not add it.

## Typography

- **One family** for the whole dashboard, from the tokens. Arabic uses the same family if it covers Arabic; otherwise the tokens file names the Arabic companion. Never a second decorative font.
- **Scale** (7 steps, nothing between): 32 / 24 / 20 / 16 / 14 / 13 / 12 px.
  - Page title 24, section title 16–20, body and table 14, table meta and captions 13/12.
  - KPI values 24–32, weight 600, `tabular-nums`.
- **Weights: 400, 500, 600 only.** Bold headings are 600; never 700+ inside cards.
- **Line height** 1.25 for headings, 1.45 for body and table cells.
- **Letter-spacing** default; `0.04em` only on 11–12 px uppercase micro-labels, and never on Arabic.
- **Numbers** in tables, KPIs and charts use `font-variant-numeric: tabular-nums` so columns line up.
- No text below 12 px. No italics. No underlines except links and hover affordance.

## Spacing

- 4 px base. Allowed steps: **4, 8, 12, 16, 20, 24, 32, 40, 48, 64**.
- Card padding 20–24; page padding 24 (32 at ≥1280); gap between sections 24; gap inside a form 16.
- Table cell padding 12 vertical / 16 horizontal; compact lists 8/12.
- Any 5, 7, 9, 11, 13, 18 or 22 px value is a mistake unless copied from the node.

## Shape and depth

- Radius: **8** controls (button, input, select), **10–12** cards and panels, **full** pills and avatars. Nothing above 12 except pills.
- At most **two** radii on one screen.
- Depth comes from the `border-subtle` hairline first. Shadow only if the node shows it, and then one soft low-alpha shadow — no `shadow-lg`, no coloured glow, no glass.
- No nested cards. A section inside a card is separated by a border or spacing, not by another card.

## Icons

- `lucide-react` only. Sizes 16 (inline/meta), 18 (buttons, nav), 20 (KPI and section headers). Stroke 1.75.
- `currentColor`; colour comes from the surrounding text, never per-icon decoration.
- One icon per label. Icon-only buttons need `aria-label` and a tooltip.
- Directional icons (chevron, arrow, back) flip in RTL; search/close/plus do not.

## Charts

- Colours from `--chart-1…6` only. Series 1 is `--primary`.
- 2 px lines, no dashes. Bars: small radius only if the node shows it.
- Grid `--border` at 1 px, horizontal only, no dashes; axis labels 12 px `--muted-foreground`.
- Legend only for 2+ series; single series gets a caption, not a legend.
- Tooltip = `--surface` + `--border` + one soft shadow, tabular numbers, unit shown (`12,480 SAR`, not `12480`).
- No gradients, no 3D, no animation on load beyond a 150 ms fade.
- No data → the empty state. Never random or placeholder points.

## States

| State | Rule |
|---|---|
| Hover | `bg-surface-muted` or `bg-accent`; no scale, no lift, no shadow growth |
| Focus | 2 px `--primary` ring with 2 px offset; visible on every interactive element |
| Selected / active nav | `bg-accent` + `--primary` text or icon |
| Disabled | 50% opacity, no pointer, still readable |
| Loading | Skeleton blocks in `bg-surface-muted` with the real layout — no spinners inside tables or cards, no layout shift |
| Empty | One sentence naming what is empty + one action; no illustration unless the design has one |
| Error | What failed, what to do, retry; never a raw exception string |
| Destructive | Dialog with the object named ("Delete product «Water 5L»"), never `window.confirm` |

## Density

- Default table row 52 px, compact 44 px. Row height does not change on hover.
- Sidebar item 40 px. Header 64 px. KPI card 96–112 px.
- One density per screen — do not mix compact and comfortable rows.

## Motion

- 120–180 ms, `ease-out`, opacity and transform only.
- No bounce, no spring, no per-row entrance, no parallax, no animated counters unless the design shows them.
- Respect `prefers-reduced-motion: reduce` everywhere.

## Copy

- Sentence case. No exclamation marks. No emoji.
- Banned filler: "seamlessly", "elevate", "unlock", "supercharge", "your all-in-one", "boost".
- Labels are domain nouns from the backend vocabulary, not synonyms.
- Numbers, dates and currency through `Intl` with the shared locale; SAR in English, ر.س in Arabic; dates in `Asia/Riyadh`.
- Arabic labels are usually longer: never truncate a label to fit — wrap or widen the column.
