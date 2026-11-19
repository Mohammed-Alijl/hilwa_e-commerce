# AI-slop blocklist

Slop is not ugliness — it is the visual and verbal evidence that nobody looked at the design. Every row below is a pattern that appears in generated dashboards and does not appear in our Figma file.

## Visual

| Pattern | Why it reads as AI | Do instead |
|---|---|---|
| Purple→pink, indigo→cyan or any `bg-gradient-*` | Generic SaaS template, 2023 era | Flat `bg-primary` or `bg-background` |
| Glassmorphism, `backdrop-blur`, translucent cards | Decorative trend with no function | Opaque `bg-surface` + `border-subtle` |
| Glow / coloured / `shadow-xl` | Adds fake depth to flat design | Hairline border, at most one soft shadow |
| Hero-style page header: centred, big, subtitle, 3 CTAs | A landing page pasted into an admin | 24 px H1 left, one primary action right |
| Emoji as icons (🚀 ✨ 🔥 ✅) | Toy tone, inconsistent metrics | `lucide-react`, one size, `currentColor` |
| Everything `rounded-full` / pill buttons | Trend, not the design | 8 px controls, full only for pills/avatars |
| `rounded-2xl` / `rounded-3xl` cards | Template default | 10–12 px |
| Rainbow statuses (7 random hues) | Colour as decoration | Tones from tokens; 7-status palette comes from the donut node |
| A different accent per table cell or row | Confetti | Only the status pill carries colour |
| Card inside card inside card | Depth soup | One card level; separate with border or spacing |
| Centred body text inside cards | Marketing layout | Left-aligned, ragged right |
| Decorative blobs, particles, noise, mesh | Filler that hides weak structure | Nothing |
| Scale/lift on table-row hover, bouncing buttons | Showreel motion | Background tint, 150 ms |
| 3+ font weights, 2 families, italic headings | Picked ad hoc | 400/500/600, one family |
| ALL-CAPS + wide tracking everywhere | Shouting micro-label style misapplied | Sentence case; caps 11–12 px only |
| `text-gray-400` on white | Contrast 2.8:1 — unreadable | `text-muted` (`#68818e`) minimum |
| Five radii on one screen | No system | Max two |
| Truncating labels with `…` to make a column fit | Meaning lost, especially in Arabic | Wrap, or widen the column |
| Charts with no axis, unit, tooltip or legend | Decoration, not data | Labelled axes, unit in tooltip, tabular numbers |
| Fake chart with plausible-looking random data | Lies in production | Empty state until real data |

## Code

| Pattern | Do instead |
|---|---|
| `#0af`, `rgb(...)`, `hsl(...)` in TSX | Semantic token |
| `bg-slate-50`, `text-blue-600` (any Tailwind palette shade) | `bg-surface`, `text-primary`, … |
| `style={{ color: ... }}` | A class |
| `!important`, `!mt-0` chains | Fix the component API |
| `font-['Inter']` | Theme `fontFamily` |
| Exported SVG icon set | `lucide-react`; export only brand marks |
| `animate-pulse` on content | Skeleton primitives only |
| `console.log` left behind | Remove |

## Copy

| Banned | Why | Instead |
|---|---|---|
| "Seamlessly manage your…" | LLM filler | "Products" |
| "Elevate / Unlock / Supercharge / Boost" | Marketing verbs in an admin | The action: "Add product" |
| "This table shows all orders" | Narrating the UI | Delete it |
| Exclamation marks, emoji in toasts | Tone mismatch | "Product saved" |
| "Oops! Something went wrong" | Says nothing | "Could not save the product. Check the form and try again." |
| "No data found" | Dead end | "No orders yet. Create the first order." |
| Renamed domain nouns ("Options", "Branches") | Desynchronises UI, backend and translations | `Attribute value`, `Store` |

## Grep gate

Run before review; every hit is a finding:

```bash
grep -rnE --include='*.tsx' --include='*.ts' \
  "bg-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}|#[0-9a-fA-F]{3,8}\b|rgba?\(|hsl\(|bg-gradient|backdrop-blur|shadow-(xl|2xl)|rounded-(2xl|3xl)|text-transparent" \
  resources/js/dashboard

grep -rnP --include='*.tsx' --include='*.ts' "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" resources/js/dashboard

grep -rnE --include='*.tsx' --include='*.ts' "console\.log|style=\{\{|window\.(confirm|alert|prompt)" resources/js/dashboard
```

Allow-list, and nothing else:

- `resources/css/dashboard.css` and `tailwind.config.js` — the only files allowed to contain hex values.
- `lib/format.ts` — `Intl` options.
- Computed geometry (`style={{ width: \`${percent}%\` }}`) — the one legitimate inline style.
