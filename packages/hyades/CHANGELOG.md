# Changelog

## 0.1.0 (2026-12-02)

The first version on npm: `npm install @klementine/hyades`.

- **Tabs** (`@klementine/hyades/tabs`), the first tool. The row as data: `activated`,
  `stepped`, `moved` and `shifted`, on a `TabList` of `{ tabs, active }`. A drag as numbers:
  `pressed`, `dragged`, `aside`, `nudge` and `SLOP`, on the `Box` and `Drag` types.
- One package with an import path per tool. `@klementine/hyades` alone has no entry.
- Plain TypeScript, shipped as ES modules with their types, with no dependencies. It compiles
  without the DOM's types and without Node's.
