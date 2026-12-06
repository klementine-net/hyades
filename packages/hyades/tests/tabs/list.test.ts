import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activated, moved, shifted, stepped, type TabList } from '../../src/tabs/index.ts';

/*
 * The row as data (src/tabs/list.ts): which tab is in front, and where each one stands. A change
 * that changes nothing hands back the very state it was given.
 */

const row = (...ids: string[]): TabList => ({ tabs: ids.map((id) => ({ id })), active: ids[0] });
const order = (state: TabList) => state.tabs.map((t) => t.id).join(' ');

test('bringing a tab forward: only one that is open, and the same one changes nothing', () => {
	const state = row('a', 'b');
	assert.equal(activated(state, 'b').active, 'b');
	assert.equal(activated(state, 'a'), state);
	assert.equal(activated(state, 'gone'), state);
});

test('stepping goes to the next or previous tab and round at the ends', () => {
	const state = row('a', 'b', 'c');
	assert.equal(stepped(state, 1).active, 'b');
	assert.equal(stepped(state, -1).active, 'c');
	assert.equal(stepped({ ...state, active: 'c' }, 1).active, 'a');
	// One tab: it stays, and nothing changes.
	const one = row('a');
	assert.equal(stepped(one, 1), one);
});

test('stepping in an empty row, or from a tab that is not open, changes nothing', () => {
	const empty: TabList = { tabs: [], active: '' };
	assert.equal(stepped(empty, 1), empty);
	assert.equal(stepped(empty, -1), empty);
	const stray = { ...row('a', 'b', 'c', 'd'), active: 'gone' };
	assert.equal(stepped(stray, 1), stray);
	assert.equal(stepped(stray, -1), stray);
});

test('a tab moves to another place in the row', () => {
	const state = row('a', 'b', 'c');
	assert.equal(order(moved(state, 'a', 2)), 'b c a');
	assert.equal(order(moved(state, 'c', 0)), 'c a b');
	assert.equal(moved(state, 'b', 1), state);
	assert.equal(order(moved(state, 'a', 99)), 'b c a');
	assert.equal(moved(state, 'gone', 0), state);
});

test('a key moves a tab one place, and at an end of the row it stays', () => {
	const state = row('a', 'b', 'c');
	assert.equal(order(shifted(state, 'a', 1)), 'b a c');
	assert.equal(order(shifted(state, 'c', -1)), 'a c b');
	assert.equal(order(shifted(state, 'b', 1)), 'a c b');
	assert.equal(shifted(state, 'a', -1), state);
	assert.equal(shifted(state, 'c', 1), state);
	assert.equal(shifted(state, 'gone', 1), state);
	// Which tab is in front does not change with its place.
	assert.equal(shifted(state, 'a', 1).active, 'a');
});

test('a tab is whatever the caller says it is, and the state keeps what else it carries', () => {
	const state = {
		tabs: [
			{ id: 'a', title: 'Inbox' },
			{ id: 'b', title: 'Notes' }
		],
		active: 'a',
		window: 'main'
	};
	const next = shifted(activated(state, 'b'), 'b', -1);
	assert.deepEqual(next, {
		tabs: [
			{ id: 'b', title: 'Notes' },
			{ id: 'a', title: 'Inbox' }
		],
		active: 'b',
		window: 'main'
	});
	// The state that was handed in is never written to.
	assert.equal(state.tabs[0].id, 'a');
	assert.equal(state.active, 'a');
});
