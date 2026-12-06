<script>
	import { Notice } from '#docs';
</script>

<Notice />

## Install

```sh
npm install @klementine/hyades
```

Node, a bundler, a worker or a test: anything that loads ES modules runs it. It has no
dependencies and needs neither a DOM nor Tauri.

## Import a tool

Each tool has its own path. Import from the tool, never from the package alone:

```ts
import { activated, stepped } from '@klementine/hyades/tabs';
import { offset, weighed } from '@klementine/hyades/optical';
```

## The shape of every tool

- **State in, state out.** A change is a function from one state to the next. It never writes
  to what it is handed, it keeps whatever else the state carries, and a change that changes
  nothing hands back the very same object. `next === state` says whether there is anything to
  draw or to save.
- **Numbers in, numbers out.** A tool never measures and never draws. Your app measures what
  is on the screen (where the tabs stand, the pixels of a letter) and hands the numbers in;
  what comes back says where to draw.
- **Your state, your screen.** Keep the state where your app keeps its state: a variable, a
  store, a framework's reactive value. Draw it with whatever your app draws with.

## A row of tabs in a few lines

```ts
import { activated, stepped, type TabList } from '@klementine/hyades/tabs';

type Tab = { id: string; title: string };

let list: TabList<Tab> = {
	tabs: [
		{ id: 'inbox', title: 'Inbox' },
		{ id: 'notes', title: 'Notes' }
	],
	active: 'inbox'
};

function set(next: TabList<Tab>) {
	if (next === list) return; // nothing changed: nothing to draw
	list = next;
	draw(list); // your row, in your framework
}

set(activated(list, 'notes')); // a click on Notes
set(stepped(list, 1)); // a key: the next tab
```

[Tabs](../tabs/) has the whole row and the drag; [the demo](../../demo/) is a window built on
it, in plain DOM, with no framework.

[Tabs](../tabs/)
