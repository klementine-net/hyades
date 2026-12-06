<script>
	import { Notice } from '#docs';
</script>

Hyades is headless logic for desktop apps built with [Tauri](https://tauri.app): the rules of
the things a desktop window is made of, in plain TypeScript. It draws nothing. It keeps no
state and knows no framework: you keep the state and you build the screen.

<Notice />

## The tools

Hyades is a set of small tools, one per job. Each has an import path of its own, so an app
loads only the tools it imports. A tool never imports another.

| Tool                          | Import                       | What                                                                         |
| ----------------------------- | ---------------------------- | ---------------------------------------------------------------------------- |
| [Tabs](../tabs/)              | `@klementine/hyades/tabs`    | a row of tabs as data, and dragging a tab to another place as numbers        |
| [Optical middle](../optical/) | `@klementine/hyades/optical` | where a thing's ink lies, and the move that makes it look centred in its box |

`@klementine/hyades` alone has no entry: a name like `moved` only says what it means beside its
tool's name.

## How it grows

A tool comes in when a real app needs it, never from a list drawn up in advance. Tabs came
from a desktop app's window; the optical middle from lines that have to look centred under an
icon. What a window needs that is already done well elsewhere (keyboard
shortcuts, a window's size and place, a single instance) is left to the libraries and plugins
that do it.

## Where it stands

- **Tested in Node.** Every function has its tests, run straight from the source. The demo is
  worked in Chrome. Nobody has tried it in a real Tauri window, in another browser, on a touch
  screen or with a screen reader.
- **Built with AI.** The code, the tests and these pages are written by AI coding agents
  (Claude Code), directed by the project's maintainers.
- **Plain TypeScript, no dependencies.** ES modules with their types. It compiles without the
  DOM's types and without Node's, so it also runs where there is no window: in a test, a
  worker, a script.

## The name

The Hyades are a star cluster in the constellation Taurus: separate stars that belong
together. So are the tools in here, each on its own and all under one name. The brightest
stars of the cluster are called Theta Tauri and Epsilon Tauri, and that is the nod to Tauri.

[Getting started](../start/)
