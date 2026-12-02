# Hyades

Headless logic for desktop apps built with [Tauri](https://tauri.app): the rules of the things
a desktop window is made of, in plain TypeScript. Hyades draws nothing. It keeps no state and
knows no framework: you keep the state and you build the screen. A Klementine project.

> **Early development.** Hyades has one tool so far, and it is young. Its API will change
> between releases without notice, and much of what a window's tabs need is
> [not there yet](#not-there-yet). Pin the version you install.

```sh
npm install @klementine/hyades
```

ES modules with their types, with no dependencies. It compiles without the DOM's types, so it
also runs where there is no window: in a test, a worker, a script. Nothing in it calls Tauri;
it is shaped for a Tauri window all the same (see [Wiring a drag](#wiring-a-drag)).

Hyades is a set of small tools, one per job. Each tool has an import path of its own, so an
app loads only the tools it imports.

| Tool          | Import                    | What                                                                  |
| ------------- | ------------------------- | --------------------------------------------------------------------- |
| [Tabs](#tabs) | `@klementine/hyades/tabs` | a row of tabs as data, and dragging a tab to another place as numbers |

## Tabs

Tabs without a screen: the rules of a row of tabs, and of dragging one to another place. You
keep the state and you build the row.

### The row as data

A `TabList` is `{ tabs, active }`: the tabs in their order, and the id of the one in front. A
tab is whatever your app says it is, as long as it has an `id`.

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

| Function                  | What it gives back                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `activated(state, id)`    | The row with another tab in front. An id that is not open changes nothing.                                                                        |
| `stepped(state, by)`      | The row with the tab before (`-1`) or after (`1`) the one in front brought to the front, going round at the ends. The row needs at least one tab. |
| `moved(state, id, index)` | The row with a tab at another place. `index` counts the row without that tab, and is held within the row. An id that is not open changes nothing. |
| `shifted(state, id, by)`  | The row with a tab one place nearer its start (`-1`) or its end (`1`): what a key does. At an end of the row the tab stays.                       |

Every one of them is a function from one state to the next. The state you hand in is never
written to; what else it carries besides `tabs` and `active` is kept. A change that changes
nothing hands back the very same object, so `next === list` says whether there is anything to
draw or to save.

### A drag as numbers

Dragging a tab to another place is arithmetic on where the tabs stand and where the pointer
is. You measure your tabs once, as the pointer goes down, and feed the pointer in as it moves.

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

| Name                         | What                                                                                                                                                                                |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Box`                        | A tab as the row has laid it out: `{ id, start, size }`, where it starts along the row and how long it is.                                                                          |
| `pressed(id, at, boxes)`     | The pointer went down on a tab, at `at`. Nothing moves yet. `boxes` are in the row's order.                                                                                         |
| `dragged(drag, at)`          | The pointer is at `at` now.                                                                                                                                                         |
| `Drag`                       | What the two give back. `moving`: a drag, no longer a press. `offset`: how far the dragged tab is from its place. `index`: the place it takes when let go now, as `moved` takes it. |
| `aside(drag)`                | How far each of the other tabs stands aside, by id. A tab that keeps its place is not in it.                                                                                        |
| `SLOP`                       | How far the pointer may move before a press becomes a drag: 5.                                                                                                                      |
| `nudge(pointer, start, end)` | For a row that scrolls: how far to scroll it for this frame while the pointer holds a tab near one of its ends.                                                                     |

How a drag behaves:

- **A press that barely moves is no drag.** Until the pointer has left the spot it went down
  on by more than `SLOP`, `moving` is false and nothing is drawn: the press is still a click.
  Once it is a drag it stays one, also back on that spot.
- **A tab steps aside once the dragged one covers more than half of it**, by the dragged
  tab's length and the room between two tabs.
- **The dragged tab never leaves the row**: `offset` stops at the row's two ends.
- **All positions run along the row**, in the row's own content. A row that is scrolled adds
  how far it is scrolled to where the pointer is on the screen.

### Wiring a drag

The library never sees an event. A row built on it does four things:

1. **Pointer down on a tab:** measure every tab, hold the pointer on the tab
   (`setPointerCapture`), call `pressed`.
2. **Pointer move:** call `dragged`. While `drag.moving`, draw the dragged tab at
   `drag.offset` and each of the others at what `aside(drag)` says for it.
3. **Pointer up:** if `drag.moving`, hand `drag.id` and `drag.index` to `moved`. If not, it
   was a click.
4. **Escape, or a pointer that is taken away** (`pointercancel`, `lostpointercapture`): drop
   the drag and draw the row at rest. No state has changed, so there is nothing to undo.

Pointer events, not the browser's own drag and drop: in a Tauri window on Windows that one
does not reach the page while Tauri handles dropped files, which is its default. With the
pointer held by the tab, the drag also goes on while the pointer is over whatever lies under
the row.

A row that scrolls is carried along under a held tab, frame by frame:

```ts
// once per frame while a tab is held; `box` is the row's place on the screen
const by = nudge(pointerX, box.left, box.right);
if (by) {
	row.scrollLeft += by;
	drag = dragged(drag, pointerX - box.left + row.scrollLeft);
}
```

The repository's `examples/tabs-dom` is all of this but the scrolling, in plain DOM, with no
framework, in one file.

### Not there yet

What a window's tabs need beyond this, and Hyades does not have yet:

- opening and closing a tab
- bringing the row back after a restart
- a keyboard model for the row: which key brings which tab to the front, and where the focus
  goes
- a row with more tabs than fit (`nudge` is the only part of it that is here)
- one page per tab, kept alive behind the others

## The name

The Hyades are a star cluster in the constellation Taurus: separate stars that belong together.
So are the tools in here, each on its own and all under one name. The brightest stars of the
cluster are called Theta Tauri and Epsilon Tauri, and that is the nod to Tauri.

## Built with AI

Hyades' code, tests and documentation are written by AI coding agents (Claude Code), directed
by the project's maintainers.

## Credits

Hyades takes its idea from the [TanStack](https://tanstack.com) libraries: logic without a
screen, and the screen left to whoever builds on it. It is an independent project, and is not
affiliated with TanStack or with Tauri.

## Develop

```sh
pnpm test   # node --test, straight from the source
pnpm check  # the source compiles without the DOM's types and without Node's
pnpm build  # dist: JavaScript and types
```

## Licence

[MIT](LICENSE). Use it, change it, ship it; keep the copyright notice.
