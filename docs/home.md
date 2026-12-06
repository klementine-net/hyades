<script>
	import { Notice } from '#docs';
</script>

## Start

Install it and import the tool you need, each from its own path. A tool is a handful of
functions from one state to the next: you keep the state, you draw it.

```sh
npm install @klementine/hyades
```

[Getting started](docs/start/)

```ts
import { activated, moved, type TabList } from '@klementine/hyades/tabs';

let list: TabList = { tabs: [{ id: 'inbox' }, { id: 'notes' }], active: 'inbox' };

list = activated(list, 'notes'); // Notes is in front
list = moved(list, 'notes', 0); // and first in the row
```

## Tabs

A row of tabs as data: which are open, in which order, which one is in front. A tab dragged to
another place as numbers: where it is drawn, which others step aside, where it lands.

[Tabs](docs/tabs/)

## Optical middle

A play key, a star, two lines under a logo: centred by their box, they do not look centred.
This tool says where their ink lies and how far to move them so they do.

[Optical middle](docs/optical/)

## The demo

A window whose row of tabs is Hyades' tabs, with a page behind each tab. One of them sets the
same things side by side, centred by measure and by eye.

[Open the demo](demo/)

## Where it stands

<Notice />

Written with AI coding agents: the code, the tests and these pages. MIT licensed.

[Introduction](docs/)
