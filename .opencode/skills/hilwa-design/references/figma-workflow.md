# Figma workflow

File: [E-commerce](https://www.figma.com/design/Cnh7sFCSJuouecdVp03Lfk/E-commerce) — `fileKey` `Cnh7sFCSJuouecdVp03Lfk`.
Known node: `2:43` — `01 · Dashboard · English`, 1440×900.
The file is unfinished: it contains the shell and the dashboard only.

## 1. Open the design properly

1. Load the Figma MCP's own design-to-code guidance first; that rule is not optional.
2. `get_screenshot` for the node at `maxDimension: 1440`, save it under `/tmp/opencode/`, and **read the image**. Do not proceed on a text description.
3. `get_metadata` for the node tree when you need section order and names.
4. `get_design_context` when you need exact values (fills, font, sizes, radii, paddings, shadows). Its output is a **reference**, never code to paste.

If the Figma MCP returns values that conflict with `docs/design-tokens.md`, the tokens win and the conflict is reported — a generated hex is not a redesign mandate.

## 2. Extract, then decide

For each block, write down before coding:

- what it is in our domain (Orders? Low stock? Driver snapshot?);
- the existing component it maps to, or `new: <name>` + one-line reason;
- every value: colour, font size/weight, radius, gap, padding, shadow, border.

For each value, three possible outcomes:

| Outcome | Action |
|---|---|
| Token exists | Use the semantic class |
| Token missing, value will repeat | Add it to `resources/css/dashboard.css` **and** `tailwind.config.js` **and** `docs/design-tokens.md` in the same commit |
| One-off from the node | Arbitrary class, used once, with a comment naming the node |

A hex that lands only in a component is always wrong.

## 3. Missing screens

The file only has the shell and the dashboard. For any other route:

1. Keep the layout, spacing, type scale, palette and table/form shapes already established.
2. Take the field set and interaction from the existing Blade page and its controller — the UI must not invent fields.
3. Build with the existing primitives; a new primitive is justified only by a block that genuinely has no equivalent.
4. Record the gap: "Figma has no `<screen>` frame; derived from `<Blade page>` using the shell tokens."

Never invent a new visual idea (a new card style, a new chart type, a new header) to fill a missing screen.

## 4. Compare, don't vibe

1. Run the app at **1440 px** wide and screenshot the route.
2. Put it next to the node screenshot. Compare in this order:
   1. **Grid** — column count, gutters, page padding, card widths.
   2. **Rhythm** — vertical gaps between sections; are they all on the 4 px scale?
   3. **Type** — sizes, weights, line heights; is the hierarchy the same?
   4. **Colour roles** — background, card, border, primary, muted text. Nothing extra.
   5. **Borders and shadows** — hairline present? shadow too strong?
   6. **Radius** — same on every card; controls at 8.
   7. **Density** — row heights, table padding, alignment of numbers.
   8. **Icon weight and size** — consistent, 16/18/20.
3. Fix the largest deviation first and re-compare. Do not fix five things blind.
4. Repeat at **360 px**, then in **Arabic (`dir="rtl"`)**, then keyboard-only.

Deviations that survive (mobile simplification, missing data, unresolved token) go in the PR:

```
Design deviations
- <screen>: <what differs> — <why> — <node id / gap>
```

## 5. Assets

- Icons: `lucide-react` equivalents. Export a Figma SVG only for a brand mark or an illustration that has no icon equivalent.
- Photos/illustrations: export at 1×/2×, store under `public/`, and reference through a typed prop or a component constant — never a remote URL.
- Charts are built with Recharts from tokens, not exported as images.
- No font files are added without updating the tokens doc and the Tailwind theme in the same commit.

## 6. Red flags during the build

- You are styling from memory instead of the screenshot.
- You added a colour that is not in the palette.
- You wrote a second card/button/badge because the first "didn't quite fit".
- You invented data to make the layout look balanced.
- The screen looks good at 1440 and you have not opened 360 or Arabic.
- You cannot name the Figma node a value came from.

Any one of these means stop and go back to step 1.
