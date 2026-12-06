# Changelog

## 0.2.0 (unreleased)

- **Optical middle** (`@klementine/hyades/optical`), the second tool: where a thing's ink lies,
  and the move that makes it look centred in its box. `weighed` weighs pixels (against a
  ground's colour, if given), `inked` weighs laid-out lines from a table of weighed letters
  (`Glyph`, `Glyphs`, `Line`; `missing` names the letters not weighed yet; a `Split` cuts
  the text into clusters), `combined`,
  `shifted`, `block` and `NONE` work on a `Weight`, and `offset` with `PULL` gives the move, kept inside the box when given where the
  thing stands (`Rect`).

### Fixes to tabs

For rows that 0.1.0 got wrong. A row with at least one tab, its tab in front open and its tabs
evenly spaced gives the same numbers as before.

- `stepped` on an empty row hands the row back unchanged; it threw a `TypeError`.
- `stepped` from a tab in front that is not open hands the row back unchanged, as `activated`
  does with an id that is not open; it brought the first tab forward for `1` and the second to
  last for `-1`.
- `pressed` takes the gap beside the dragged tab (after it, or before it when it is last); it
  took the gap between the row's first two tabs, so in a row with one tab set apart the others
  stepped aside by the wrong length.

## 0.1.0 (2026-12-02)

The first version on npm: `npm install @klementine/hyades`.

- **Tabs** (`@klementine/hyades/tabs`), the first tool. The row as data: `activated`,
  `stepped`, `moved` and `shifted`, on a `TabList` of `{ tabs, active }`. A drag as numbers:
  `pressed`, `dragged`, `aside`, `nudge` and `SLOP`, on the `Box` and `Drag` types.
- One package with an import path per tool. `@klementine/hyades` alone has no entry.
- Plain TypeScript, shipped as ES modules with their types, with no dependencies. It compiles
  without the DOM's types and without Node's.
