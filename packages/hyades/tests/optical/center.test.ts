import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NONE, offset, PULL } from '../../src/optical/index.ts';

/* From the ink's middle to the move that makes it look centred (src/optical/center.ts). */

const box = { width: 200, height: 100 };

test('ink left of the middle moves right, part of the way', () => {
	const ink = { mass: 1, x: 80, y: 50 };
	assert.deepEqual(offset(ink, box, 1), { x: 20, y: 0 });
	assert.deepEqual(offset(ink, box, 0.5), { x: 10, y: 0 });
	assert.deepEqual(offset(ink, box, 0), { x: 0, y: 0 });
	// Unless the caller says, the move goes PULL of the way.
	assert.equal(offset(ink, box).x, 20 * PULL);
	// Ink low and right moves up and left.
	assert.deepEqual(offset({ mass: 1, x: 110, y: 60 }, box, 1), { x: -10, y: -10 });
});

test('ink already in the middle, and no ink, do not move', () => {
	assert.deepEqual(offset({ mass: 3, x: 100, y: 50 }, box), { x: 0, y: 0 });
	assert.deepEqual(offset(NONE, box), { x: 0, y: 0 });
});

test('given where the thing stands, the move keeps it inside its box', () => {
	// Ink far left wants 60 right at full pull; the thing ends at 170, so 30 is all there is.
	const ink = { mass: 1, x: 40, y: 50 };
	assert.deepEqual(offset(ink, box, 1, { x: 10, y: 30, width: 160, height: 40 }), { x: 30, y: 0 });
	// With room enough, the bounds change nothing.
	assert.deepEqual(offset(ink, box, 0.25, { x: 10, y: 30, width: 160, height: 40 }), {
		x: 15,
		y: 0
	});
	// Up and left as well: ink low and right, the thing already at the top.
	assert.deepEqual(
		offset({ mass: 1, x: 150, y: 80 }, box, 1, { x: 60, y: 0, width: 100, height: 90 }),
		{
			x: -50,
			y: 0
		}
	);
	// A thing wider than its box is centred by measure along that way.
	assert.deepEqual(offset(ink, box, 1, { x: -20, y: 30, width: 260, height: 40 }), {
		x: -10,
		y: 0
	});
});
