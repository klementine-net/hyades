# Hyades

Headless logic for desktop apps built with [Tauri](https://tauri.app): the rules of the things
a desktop window is made of, in plain TypeScript. Hyades draws nothing. It keeps no state and
knows no framework: you keep the state and you build the screen, in whatever your app's pages
are written with. A Klementine project.

> [!WARNING]
> **Early development.** Hyades has two tools so far, and both are young. Its API will change
> between releases without notice, and much of what a desktop app needs is
> not there yet. Pin the version you install.

**Documentation:** <https://docs.klementine.net/hyades/>, with a page for each tool.
**Demo:** <https://docs.klementine.net/hyades/demo/>.

## Install

```sh
npm install @klementine/hyades
```

Plain TypeScript, shipped as ES modules with their types, with no dependencies. It compiles
without the DOM's types, so it also runs where there is no window: in a test, a worker, a
script. `@klementine` is the project's organization on npm.

## The tools

Hyades is a set of small tools, one per job, in one package. Each tool has an import path of
its own, so an app loads only the tools it imports.

| Tool           | Import                       | What                                                                         |
| -------------- | ---------------------------- | ---------------------------------------------------------------------------- |
| Tabs           | `@klementine/hyades/tabs`    | a row of tabs as data, and dragging a tab to another place as numbers        |
| Optical middle | `@klementine/hyades/optical` | where a thing's ink lies, and the move that makes it look centred in its box |

Nothing in the code calls Tauri, so it runs in any page. It is shaped for a Tauri window all
the same. A tab is dragged with pointer events, not with the browser's own drag and drop: on
Windows that one does not reach the page while Tauri handles dropped files, which is its
default.

## Tabs

Two modules behind one import. Everything they offer, case by case:
[`packages/hyades/README.md`](packages/hyades/README.md).

### The row as data

A `TabList` is `{ tabs, active }`: the tabs in their order, and the id of the one in front. A
tab is whatever your app says it is, as long as it has an `id`. Every change is a function from
one state to the next: `activated` brings a tab to the front, `stepped` its neighbour, `moved`
puts a tab at another place, and `shifted` moves it one place, which is what a key does.

```ts
import { activated, moved, shifted, stepped, type TabList } from '@klementine/hyades/tabs';

type Tab = { id: string; title: string };

let list: TabList<Tab> = {
	tabs: [
		{ id: 'inbox', title: 'Inbox' },
		{ id: 'notes', title: 'Notes' },
		{ id: 'files', title: 'Files' }
	],
	active: 'inbox'
};

list = activated(list, 'notes'); // Notes is in front
list = stepped(list, 1); // its neighbour is: Files (at an end of the row it goes round)
list = shifted(list, 'files', -1); // Inbox, Files, Notes
list = moved(list, 'inbox', 2); // Files, Notes, Inbox
```

The state you hand in is never written to, and a change that changes nothing hands back the
very same object, so `next === list` says whether there is anything to draw or to save.

### A drag as numbers

Dragging a tab to another place is arithmetic on where the tabs stand and where the pointer
is. You measure your tabs once, as the pointer goes down, and feed the pointer in as it moves.
Out comes how far the dragged tab is from its place, which of the others stand aside for it,
and the place it takes when it is let go, ready for `moved`.

```ts
import { aside, dragged, moved, pressed, type Box } from '@klementine/hyades/tabs';

// Pointer down on Notes. The row as it stands: where each tab starts, and how long it is.
const boxes: Box[] = [
	{ id: 'inbox', start: 0, size: 120 },
	{ id: 'notes', start: 124, size: 120 },
	{ id: 'files', start: 248, size: 120 }
];
let drag = pressed('notes', 180, boxes);

// Every pointer move.
drag = dragged(drag, 290);
drag.moving; // true: a drag now, no longer a press
drag.offset; // 110: draw Notes this far from its place
aside(drag); // { files: -124 }: Files steps back by a tab and the gap
drag.index; // 2: the place Notes takes when it is let go

// Pointer up.
if (drag.moving) list = moved(list, drag.id, drag.index);
```

For a row that scrolls, `nudge` says how far to scroll it while the pointer holds a tab near
one of its ends.

### You build the row

The demo's row of tabs ([`examples/demo/src/main.ts`](examples/demo/src/main.ts)) is a row of
tabs in plain DOM, with no framework, in one file: a click brings a tab to the front, a drag
moves it (the tab holds the pointer with `setPointerCapture`, and Escape puts it back), the
arrow keys step through the row, and Shift with an arrow key moves the tab in front. `pnpm dev`
runs it; it is also at [docs.klementine.net/hyades/demo](https://docs.klementine.net/hyades/demo/).

### Not there yet

What a window's tabs need beyond this, and Hyades does not have yet:

- opening and closing a tab
- bringing the row back after a restart
- a keyboard model for the row: which key brings which tab to the front, and where the focus
  goes
- a row with more tabs than fit (`nudge` is the only part of it that is here)
- one page per tab, kept alive behind the others

## Optical middle

A thing centred in its box by measure does not always look centred: a play triangle carries
its weight on its flat side, and lines under a logo with the last one short lean away from the
logo's axis. `@klementine/hyades/optical` says where the ink lies and how far to move the
thing so that it looks centred. You draw each letter once on a canvas of your own and hand in
its pixels; after that, any text in that font is weighed by addition alone, from where its
lines stand. What is centred by its ink and what by its box stays the app's call. Everything
it offers:
[`packages/hyades/README.md`](packages/hyades/README.md#optical-middle).
The demo's page "Optical middle" ([`examples/demo/src/optical.ts`](examples/demo/src/optical.ts))
sets a play key, an up key, a star and a logo with lines under it side by side, centred by
measure and by eye.

## The name

The Hyades are a star cluster in the constellation Taurus: separate stars that belong together.
So are the tools in here, each on its own and all under one name. The brightest stars of the
cluster are called Theta Tauri and Epsilon Tauri, and that is the nod to Tauri.

## Built with AI

Hyades' code, tests and documentation are written by AI coding agents (Claude Code), directed
by the project's maintainers.

## This repository

| Folder            | What                                                                                                           |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| `packages/hyades` | the library, `@klementine/hyades`: one folder per tool under `src`. Start there                                |
| `examples/demo`   | the demo, in plain DOM on it: a window whose row of tabs is the tabs tool, one of its pages the optical middle |
| `docs`            | the documentation: a page for each tool, shown at docs.klementine.net                                          |

Everything each tool offers, and how a drag is wired:
[`packages/hyades/README.md`](packages/hyades/README.md).

## Develop

Node 24 and pnpm 11. Everything in this repository installs from npm.

```sh
pnpm install
pnpm dev    # the demo, on http://localhost:5193
pnpm check && pnpm test && pnpm lint
pnpm build
```

The demo uses the library as it ships: built, in `packages/hyades/dist`. `pnpm dev`,
`check` and `lint` build it first, and `pnpm dev` rebuilds it on every change.

The documentation is the folder `docs/`: its pages and a manifest, by the standard of
[docs.klementine.net](https://docs.klementine.net). That site builds and shows them, with the
demo, from the package as it is on npm.

## Credits

Hyades takes its idea from the [TanStack](https://tanstack.com) libraries: logic without a
screen, and the screen left to whoever builds on it. It is an independent project, and is not
affiliated with TanStack or with Tauri.

## Licence

[MIT](LICENSE). Use it, change it, ship it; keep the copyright notice.
