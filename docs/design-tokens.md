# Design tokens — Hilwa dashboard

Source: Figma file [`Cnh7sFCSJuouecdVp03Lfk`](https://www.figma.com/design/Cnh7sFCSJuouecdVp03Lfk/E-commerce), frame `2:43` `01 · Dashboard · English` (1440×900), read with `get_design_context` on 2026-11-19 (header `2:45`, sidebar `2:44`, content `2:46`). Every value below is measured from that frame; the Figma file is the pixel source, this document is the contract.

## Colour

Semantic tokens live in `resources/css/dashboard.css` and are mapped once in `tailwind.config.js`. Components use the utility, never the value.

| CSS variable | Hex | Tailwind utility | Role in the frame |
|---|---|---|---|
| `--background` | `#f5f8fa` | `bg-background` | App canvas behind cards; sidebar user-menu fill |
| `--surface` | `#ffffff` | `bg-surface` | Cards, sidebar, header |
| `--surface-muted` | `#f7f9fb` | `bg-surface-muted` | Table header, hover fill, inset rows |
| `--border` | `#e4ebf0` | `border-subtle` | Every hairline: cards, table rows, dividers |
| `--foreground` | `#102e3c` | `text-foreground` | Primary text and brand mark |
| `--muted-foreground` | `#5e717c` | `text-muted` | Secondary text, axis labels, table meta |
| `--primary` | `#087f8c` | `bg-primary` | Primary action, links, unread badge |
| `--primary-foreground` | `#ffffff` | `text-primary-foreground` | Text on primary |
| `--primary-hover` | `#086f7a` | `bg-primary-hover` | Primary hover/pressed state (node `#086f7a`) |
| `--accent` | `#e6f5f4` | `bg-accent` | Active nav pill, selected row |
| `--accent-foreground` | `#086f7a` | `text-accent-foreground` | Text/icon on accent |
| `--success` | `#167d64` | `text-success` | Positive delta (`↑ 8.2% vs yesterday`) |
| `--success-soft` | `#e7f6f4` | `bg-success-soft` | Positive badge fill |
| `--warning` | `#f0b64a` | `bg-warning` | Warning dot / solid indicator (Pending) |
| `--warning-soft` | `#fff4dd` | `bg-warning-soft` | Warning badge fill (Unpaid, Pending, Low) |
| `--warning-foreground` | `#936009` | `text-warning-foreground` | Warning badge text |
| `--danger` | `#a74854` | `text-danger` | Destructive text (Out of Stock) |
| `--danger-soft` | `#fbecee` | `bg-danger-soft` | Destructive badge fill |
| `--danger-foreground` | `#ffffff` | `text-danger-foreground` | Text on a destructive button |
| `--danger-hover` | `#8e3a45` | `bg-danger-hover` | Destructive button hover (darker ramp of `#a74854`) |
| `--ring` | `#087f8c` | `ring-ring` | Focus ring |

Node evidence: card border `#e4ebf0`; canvas `#f5f8fa`; active nav `#e6f5f4` with label `#086f7a`; positive delta `#167d64`; warning badge `#fff4dd` / `#936009`; destructive badge `#fbecee` / `#a74854`; primary fill `#087f8c` in the unread badge.

`--muted-foreground` is `#5e717c`, the dominant secondary text in the frame. The earlier palette note `#68818e` does not appear in the fetched nodes and measures 4.11:1 on white (below AA), so it is not used. `#5e717c` measures 5.09:1 on white, 4.82:1 on `--surface-muted`, 4.77:1 on `--background`.

### Charts

| CSS variable | Hex | Source |
|---|---|---|
| `--chart-1` | `#087f8c` | primary series |
| `--chart-2` | `#0e8d9a` | Revenue line legend |
| `--chart-3` | `#a4d8dc` | Orders bars legend |
| `--chart-4` | `#f0b64a` | Pending |
| `--chart-5` | `#8f9bcc` | Assigned |
| `--chart-6` | `#20677d` | Delivered |

Order-status donut, sampled from node `2:51` for Phase 4.6 (kept out of `--chart-*` until the donut exists): Pending `#f0b64a`, Confirmed `#5d9cb8`, Assigned `#8f9bcc`, Out for Delivery `#2c9ba5`, Delivered `#20677d`, Cancelled `#c8d5de`, Returned `#90b5bc`.

### Contrast (WCAG 2.1, computed)

| Pair | Ratio | Verdict |
|---|---|---|
| `--foreground` on `--surface` | 14.21:1 | AAA |
| `--muted-foreground` on `--surface` | 5.09:1 | AA |
| `--primary` on `--surface` | 4.75:1 | AA |
| `--primary-foreground` on `--primary` | 4.75:1 | AA |
| `--accent-foreground` on `--accent` | 5.25:1 | AA |
| `--warning-foreground` on `--warning-soft` | 4.91:1 | AA |
| `--danger` on `--danger-soft` | 4.96:1 | AA |
| `--success` on `--success-soft` | 4.55:1 | AA |

`--chart-2` on white is 3.97:1 — sufficient for non-text chart graphics (3:1), not for labels.

## Typography

- **Family:** `Inter` for Latin and numerals, `Noto Sans Arabic` for Arabic. The frame uses `Inter` at Regular / Medium / Semi Bold and `Noto Sans Arabic` at Regular for Arabic strings. Both are self-hosted, variable-weight `400–600`, latin/arabic subsets in `public/fonts/`.
- **Weights:** 400, 500, 600 only. The 700 wordmark is the logo lockup, not UI text.
- **Scale (7 steps):** 32 / 24 / 20 / 16 / 14 / 13 / 12 px. Page title 24, section title 16–20, card title and body/table 14, table meta 13, captions/badges/nav 12.
- **Line height:** 1.25 headings, 1.45 body and table cells.
- **Numbers:** `tabular-nums` in tables, KPIs and charts.

Raw node sizes: page title 27, card titles 14, KPI values 22–25, table body 11–12, table headings 10–11, badges/captions 9–10, sidebar nav 12, wordmark 24. These normalize onto the scale above; anything below 12 px is raised to 12 px for readability and AA compliance. This is a deliberate craft deviation, not a new size.

## Spacing

4 px base. Allowed steps: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Page padding 24 (32 at ≥1280), section gap 24, form gap 16, card padding 20–24, table cell 12/16, compact list 8/12.

Raw node: page padding 28/26, KPI card 178.67×116 with 13/12 padding, content cards 12 px radius, section gaps 14–20, table row 38. The layout keeps the node's density; padding and gaps snap to the 4 px scale.

## Shape and depth

| Role | Radius | Utility |
|---|---|---|
| Card, panel, modal | 12 px | `rounded-xl` |
| Button, input, select, nav item | 8 px | `rounded-lg` |
| Badge, chip, small tag | 6 px | `rounded-md` |
| Avatar, pill | full | `rounded-full` |

Raw node radii: cards 12, buttons/inputs 8, nav 7, badges 5–6. Nav 7 and badges 5 round to the 8/6 steps.

**Shadows:** frame `2:43` shows none. Depth comes from the `--border` hairline only; no shadow token is defined. If a later Figma overlay shows one, add the value here and in the Tailwind theme in the same commit.

## Gaps

- Dark mode: not designed, not implemented.
- Seven order-status colours: recorded above, tokenised when the donut is built (Phase 4.6).
- Any colour, size or radius not listed here is a mistake until the Figma frame shows it.
