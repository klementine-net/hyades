import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	aside,
	dragged,
	moved,
	nudge,
	pressed,
	SLOP,
	type Box,
	type TabList
} from '../../src/tabs/index.ts';

/*
 * A tab dragged to another place (src/tabs/reorder.ts), worked out from numbers alone. Four tabs
 * of 100 with 2 between them: a 0–100, b 102–202, c 204–304, d 306–406.
 */

const row = (...ids: string[]): TabList => ({ tabs: ids.map((id) => ({ id })), active: ids[0] });
const order = (state: TabList) => state.tabs.map((t) => t.id).join(' ');
const boxes: Box[] = ['a', 'b', 'c', 'd'].map((id, i) => ({ id, start: i * 102, size: 100 }));
/** Drags `id` from its middle by `by`, and says where it lands in the row a b c d. */
function drop(id: string, by: number) {
	const own = boxes.find((box) => box.id === id)!;
	const from = own.start + 50;
	const drag = dragged(pressed(id, from, boxes), from + by);
	return { drag, lands: order(moved(row('a', 'b', 'c', 'd'), id, drag.index)) };
}

test('a press that barely moves is no drag', () => {
	let drag = pressed('b', 150, boxes);
	assert.equal(drag.moving, false);
	assert.equal(drag.gap, 2);
	drag = dragged(drag, 150 + SLOP);
	assert.equal(drag.moving, false);
	assert.deepEqual(aside(drag), {});
	drag = dragged(drag, 150 + SLOP + 1);
	assert.equal(drag.moving, true);
	// Once it is a drag it stays one, also back on the spot it began at.
	assert.equal(dragged(drag, 150).moving, true);
	assert.equal(dragged(drag, 150).offset, 0);
});

test('a tab keeps its place until it covers more than half of its neighbour', () => {
	assert.equal(drop('b', 40).lands, 'a b c d');
	assert.deepEqual(aside(drop('b', 40).drag), {});
	// b's end (202 + 53) has passed c's middle (254): c steps back by b's length and the gap.
	assert.equal(drop('b', 53).lands, 'a c b d');
	assert.deepEqual(aside(drop('b', 53).drag), { c: -102 });
	// b's start (102 − 53) has passed a's middle (50): a steps on.
	assert.equal(drop('b', -53).lands, 'b a c d');
	assert.deepEqual(aside(drop('b', -53).drag), { a: 102 });
});

test('a tab is dragged one place on, one place back, to the first place and to the last', () => {
	assert.equal(drop('b', 102).lands, 'a c b d');
	assert.equal(drop('c', -102).lands, 'a c b d');
	assert.equal(drop('d', -306).lands, 'd a b c');
	assert.deepEqual(aside(drop('d', -306).drag), { a: 102, b: 102, c: 102 });
	assert.equal(drop('a', 306).lands, 'b c d a');
	assert.deepEqual(aside(drop('a', 306).drag), { b: -102, c: -102, d: -102 });
	// Dragged out and back to where it was: nothing changes.
	const back = dragged(drop('a', 306).drag, 50);
	assert.equal(back.index, 0);
	assert.equal(order(moved(row('a', 'b', 'c', 'd'), 'a', back.index)), 'a b c d');
});

test('the dragged tab never leaves the row', () => {
	assert.equal(drop('b', 5000).drag.offset, 204);
	assert.equal(drop('b', 5000).lands, 'a c d b');
	assert.equal(drop('b', -5000).drag.offset, -102);
	assert.equal(drop('b', -5000).lands, 'b a c d');
});

test('a row of one tab, and a tab that is not in the row', () => {
	const alone = [{ id: 'a', start: 0, size: 100 }];
	const drag = dragged(pressed('a', 50, alone), 400);
	assert.equal(drag.offset, 0);
	assert.equal(drag.index, 0);
	const stray = pressed('gone', 50, boxes);
	assert.equal(dragged(stray, 400), stray);
});

test('the gap is the one beside the dragged tab', () => {
	// a stands apart (20 before b), the others 2 apart: a 0–100, b 120–220, c 222–322, d 324–424.
	const apart: Box[] = [
		{ id: 'a', start: 0, size: 100 },
		{ id: 'b', start: 120, size: 100 },
		{ id: 'c', start: 222, size: 100 },
		{ id: 'd', start: 324, size: 100 }
	];
	assert.equal(pressed('c', 272, apart).gap, 2);
	// c dragged over d: d steps back to where c stood, by c's length and that gap.
	assert.deepEqual(aside(dragged(pressed('c', 272, apart), 332)), { d: -102 });
	// The last tab has no tab after it: the gap before it.
	assert.equal(pressed('d', 374, apart).gap, 2);
	assert.equal(pressed('a', 50, apart).gap, 20);
	// One tab, no gap; a tab that is not in the row keeps the row's first gap.
	assert.equal(pressed('a', 50, [{ id: 'a', start: 0, size: 100 }]).gap, 0);
	assert.equal(pressed('gone', 50, apart).gap, 20);
	assert.equal(pressed('a', 50, []).gap, 0);
});

test('near an end of a scrolling row the row is nudged along, faster the nearer the end', () => {
	assert.equal(nudge(500, 0, 1000), 0);
	assert.equal(nudge(36, 0, 1000), 0);
	assert.ok(nudge(30, 0, 1000) < 0);
	assert.ok(nudge(2, 0, 1000) < nudge(30, 0, 1000));
	assert.equal(nudge(-50, 0, 1000), -14);
	assert.ok(nudge(990, 0, 1000) > 0);
	assert.equal(nudge(1200, 0, 1000), 14);
});
