# Agents: Hyades

Hyades: headless logic for desktop apps built with Tauri, a Klementine project. A pnpm
workspace: the library in `packages/hyades` (`@klementine/hyades`), a set of tools with one
folder per tool under its `src` (tabs are the first: `src/tabs`, imported as
`@klementine/hyades/tabs`), the demo built on it in `examples/demo`, and its documentation in
`docs/`. Read README.md, then this.

- **A tool draws nothing.** Plain TypeScript: no DOM, no framework, no Node API, and no
  dependency when it runs. Whoever uses it keeps the state, measures and draws. Two things
  hold that: `tsconfig.build.json` compiles `src` with neither the DOM's types nor Node's in
  reach, and `tests/package.test.ts` fails when a source file imports anything but the files
  beside it in its tool's folder, or the package gains a dependency.
- **State in, state out.** A change is a function from one state to the next. It never writes
  to what it was handed, it keeps what else the state carries, and a change that changes
  nothing hands back the very same object (callers compare with `===`).
- **Erasable TypeScript only** (no enums, no parameter properties), and imports end in `.ts`:
  Node runs the tests straight from the source, and the build rewrites the imports to `.js`.
- **One package, one import path per tool.** A new tool is a folder `src/<name>` with an
  `index.ts`, the entry `./<name>` in `package.json`, and its line in `tests/package.test.ts`.
  The package has no entry of its own (`@klementine/hyades` alone imports nothing): names
  like `moved` and `pressed` only say what they mean beside their tool's name. A tool never
  imports another tool.
- **What a tool exports is a promise.** The names are listed in `tests/package.test.ts`: add
  to them, never rename one or change what a caller sees of it.
- **Every public function has a test** under `node --test`, in the test file of its module
  (`tests/tabs/list.test.ts` for `src/tabs/list.ts`).
- **The demo is the screen.** One app, `examples/demo`: a window whose row of tabs is the
  tabs tool, with a page behind each tab, one of them per tool that has something to show. It
  wires each tool in as little code as it takes, on the library as it ships (built, from
  `dist`). Nothing a tool needs lives in it, and its look is its own plain CSS. It is also
  the demo of the documentation site.
- **`docs/` is the documentation site's**, by the standard of docs.klementine.net: the
  manifest `docs.json`, a page per tool in `pages/`, the demo as `demo.app`. The site runs the
  package from npm, so a page shows only what is published; a new tool or a changed name gets
  its page in the same change.
- **Everything installs from npm.** No dependency on anything private or outside this
  repository (`file:` paths, sibling checkouts): a bare clone must install, build and test.
- **MIT.** The licence text is `LICENSE` at the root and again in `packages/hyades`, where
  npm packs it; keep the two the same.
- **Published on npm; publishing is the maintainer's.** He runs `pnpm publish` in
  `packages/hyades` from his own terminal (npm asks for a browser confirmation). A change for
  a new version sets `version` in `packages/hyades/package.json` and adds its entry at the
  top of `packages/hyades/CHANGELOG.md`; the tag `v<version>` is made once it is on npm. A
  published version cannot be replaced: a fix is the next version.
- **This repository is public, in the Klementine organization.** No local paths or anything
  private in code, docs or commit messages, and no other products by name.
- **The docs read as a published library**: an early-development warning where people arrive,
  openly built with AI, TanStack credited once per README (in Credits) and named nowhere
  else, nothing described by comparison.
- **Checks:** `pnpm check`, `pnpm test`, `pnpm lint`, `pnpm build` at the root (Node 24,
  pnpm 11). Where they are installed through asdf, call them by the absolute path of the
  install: the shims fail outside an interactive shell.
- Commits: `<gitmoji> <type>(<scope>): <subject>`, e.g. `✨ feat(tabs): …`.
- Code, comments and docs in English.
