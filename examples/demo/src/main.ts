/*
 * Hyades' demo, in plain DOM: a window whose row of tabs is Hyades' tabs
 * (@klementine/hyades/tabs), with a page behind each tab. The page "Optical middle" is the
 * optical tool's (optical.ts). The library keeps no state and draws nothing, so everything that
 * is seen or touched is here: this file keeps the row (`list`), measures the tabs, feeds the
 * pointer in, and draws what comes out.
 *
 * Click a tab to bring it to the front. Drag it to another place; Escape puts it back. With
 * the row in focus, the arrow keys step through the tabs, and Shift with an arrow key moves
 * the tab in front.
 */
import {
	activated,
	aside,
	dragged,
	moved,
	pressed,
	shifted,
	stepped,
	type Box,
	type Drag,
	type TabList
} from '@klementine/hyades/tabs';
import './optical.ts';

// A tab is whatever the app says it is, as long as it has an id. Here each one has a page,
// the element `#panel-<id>` of index.html.
type Tab = { id: string; title: string };

let list: TabList<Tab> = {
	tabs: [
		{ id: 'hyades', title: 'Hyades' },
		{ id: 'tabs', title: 'Tabs' },
		{ id: 'optical', title: 'Optical middle' }
	],
	active: 'hyades'
};

const row = document.querySelector<HTMLElement>('#row')!;
const panels = new Map(
	list.tabs.map((tab) => [tab.id, document.querySelector<HTMLElement>(`#panel-${tab.id}`)!])
);
const state = document.querySelector<HTMLElement>('#state')!;
const said = document.querySelector<HTMLElement>('#said')!;

// ── Drawing ──────────────────────────────────────────────────────────────────────────────
// One element per tab, made once and kept: a drag holds the pointer on its tab's element,
// so drawing only ever changes what an element says, never which element it is.
const els = new Map<string, HTMLButtonElement>();
for (const tab of list.tabs) {
	const el = document.createElement('button');
	el.type = 'button';
	el.className = 'tab';
	el.id = `tab-${tab.id}`;
	el.setAttribute('role', 'tab');
	el.setAttribute('aria-controls', `panel-${tab.id}`);
	// The title is an element of its own: a long one is cut where the tab ends, and the tab's
	// shape (style.css) is not cut with it.
	const title = document.createElement('span');
	title.textContent = tab.title;
	el.append(title);
	panels.get(tab.id)!.setAttribute('aria-labelledby', el.id);
	// Also the click that ends a drag arrives here. It finds its tab in front already, so it
	// changes nothing; an app whose click does more than this has to tell the two apart.
	el.addEventListener('click', () => set(activated(list, tab.id)));
	el.addEventListener('pointerdown', (event) => down(event, tab.id));
	el.addEventListener('pointermove', follow);
	el.addEventListener('pointerup', up);
	el.addEventListener('pointercancel', back);
	el.addEventListener('lostpointercapture', back);
	els.set(tab.id, el);
}

function draw() {
	// A press that has not moved yet draws nothing: only a drag lifts tabs out of their places.
	const moving = drag?.moving ? drag : null;
	// First of all, whether a drag is on: the others' short move aside hangs on it (style.css),
	// and it has to be off before a tab is put back, or a tab let go of slides to its place.
	row.toggleAttribute('data-reordering', !!moving);

	const order = list.tabs.map((tab) => els.get(tab.id)!);
	// The row's children change only with the order. Putting a tab at another place among
	// them takes the focus off it, so the focus is given back.
	if (order.some((el, i) => row.children[i] !== el)) {
		const focused = document.activeElement;
		row.replaceChildren(...order);
		if (focused instanceof HTMLElement && row.contains(focused)) focused.focus();
	}
	const stood = moving ? aside(moving) : {};
	for (const tab of list.tabs) {
		const el = els.get(tab.id)!;
		const front = tab.id === list.active;
		// The dragged tab is where the pointer has taken it; the others stand aside for it.
		const lift = moving?.id === tab.id ? moving.offset : (stood[tab.id] ?? 0);
		el.setAttribute('aria-selected', String(front));
		el.tabIndex = front ? 0 : -1;
		el.toggleAttribute('data-dragged', moving?.id === tab.id);
		el.style.transform = lift ? `translateX(${lift}px)` : '';
	}

	// Only the page of the tab in front is shown.
	for (const [id, panel] of panels) panel.hidden = id !== list.active;
	state.textContent = [
		'{',
		'  tabs: [',
		...list.tabs.map((tab) => `    { id: '${tab.id}', title: '${tab.title}' },`),
		'  ],',
		`  active: '${list.active}'`,
		'}'
	].join('\n');
}

/** The next state is kept and drawn. A change that changes nothing hands back the same state. */
function set(next: TabList<Tab>) {
	if (next === list) return;
	list = next;
	draw();
}

/** A tab takes another place, and its new place is said for whoever does not see the row. */
function place(id: string, next: TabList<Tab>) {
	if (next === list) return;
	set(next);
	const at = list.tabs.findIndex((tab) => tab.id === id);
	said.textContent = `${list.tabs[at].title} moved to place ${at + 1} of ${list.tabs.length}.`;
}

// ── Dragging a tab to another place ──────────────────────────────────────────────────────
// Pointer events, with the pointer held by the tab (`setPointerCapture`), so the drag goes
// on wherever the pointer is. Not the browser's own drag and drop: in a Tauri window on
// Windows that one does not reach the page while Tauri handles dropped files, its default.
let drag: Drag | null = null;
let held: { pointer: number; tab: HTMLElement } | null = null;

/** A place on the screen as a place along the row's own content. */
const along = (x: number) => x - row.getBoundingClientRect().left + row.scrollLeft;

function down(event: PointerEvent, id: string) {
	if (event.button !== 0 || list.tabs.length < 2) return;
	// The row as it stands now, measured once: where each tab starts and how long it is.
	const boxes: Box[] = list.tabs.map((tab) => {
		const box = els.get(tab.id)!.getBoundingClientRect();
		return { id: tab.id, start: along(box.left), size: box.width };
	});
	const tab = event.currentTarget as HTMLElement;
	tab.setPointerCapture(event.pointerId);
	held = { pointer: event.pointerId, tab };
	drag = pressed(id, along(event.clientX), boxes);
}

function follow(event: PointerEvent) {
	if (!drag || event.pointerId !== held?.pointer) return;
	const was = drag.moving;
	drag = dragged(drag, along(event.clientX));
	if (!drag.moving) return;
	// A drag now, no longer a press: the tab comes to the front, as a pressed tab does.
	if (!was) list = activated(list, drag.id);
	draw();
}

/** The pointer is let go of, and the drag is over. */
function release() {
	if (held?.tab.hasPointerCapture(held.pointer)) held.tab.releasePointerCapture(held.pointer);
	held = null;
	drag = null;
}

function up(event: PointerEvent) {
	if (!drag || event.pointerId !== held?.pointer) return;
	const done = drag;
	release();
	// A press that never moved: the click that follows brings the tab to the front.
	if (!done.moving) return;
	const next = moved(list, done.id, done.index);
	// Let go where it was: nothing changes, and the row is drawn at rest again.
	if (next === list) draw();
	else place(done.id, next);
}

/** The drag ends without a new place: every tab is back where it was. */
function back() {
	if (!drag) return;
	release();
	draw();
}

// Escape puts a dragged tab back where it was. It is heard before anything else on the page,
// and goes no further: the key belongs to the drag while there is one.
window.addEventListener(
	'keydown',
	(event) => {
		if (event.key !== 'Escape' || !drag?.moving) return;
		event.preventDefault();
		event.stopPropagation();
		back();
	},
	true
);

// ── Keys ─────────────────────────────────────────────────────────────────────────────────
// The row is one stop for the Tab key. An arrow key brings the neighbour to the front; with
// Shift it moves the tab in front one place, which is what a drag does with the pointer.
row.addEventListener('keydown', (event) => {
	const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
	if (!by || drag || event.altKey || event.ctrlKey || event.metaKey) return;
	event.preventDefault();
	if (event.shiftKey) place(list.active, shifted(list, list.active, by));
	else set(stepped(list, by));
	els.get(list.active)?.focus();
});

draw();
