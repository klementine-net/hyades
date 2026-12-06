import { test } from 'node:test';
import assert from 'node:assert/strict';
import { block, combined, NONE, shifted } from '../../src/optical/index.ts';

/* Weights adding up like masses (src/optical/weight.ts). */

test('weights balance where their masses do', () => {
	assert.deepEqual(
		combined([
			{ mass: 1, x: 0, y: 0 },
			{ mass: 3, x: 4, y: 8 }
		]),
		{ mass: 4, x: 3, y: 6 }
	);
	// One weight is itself; none, and only weightless ones, are no ink.
	assert.deepEqual(combined([{ mass: 2, x: 5, y: 7 }]), { mass: 2, x: 5, y: 7 });
	assert.equal(combined([]), NONE);
	assert.equal(combined([NONE, { mass: 0, x: 9, y: 9 }]), NONE);
	// What weighs nothing pulls nowhere, wherever it says it is.
	assert.deepEqual(
		combined([
			{ mass: 1, x: 2, y: 2 },
			{ mass: 0, x: 100, y: 100 }
		]),
		{
			mass: 1,
			x: 2,
			y: 2
		}
	);
});

test('a weight moved keeps its mass, and a move of nothing is the same weight', () => {
	const w = { mass: 2, x: 1, y: 1 };
	assert.deepEqual(shifted(w, 3, -1), { mass: 2, x: 4, y: 0 });
	assert.equal(shifted(w, 0, 0), w);
	assert.equal(shifted(NONE, 5, 5), NONE);
});

test('a block weighs its area times how much of it is ink, at its middle', () => {
	assert.deepEqual(block({ x: 10, y: 20, width: 4, height: 6 }), { mass: 24, x: 12, y: 23 });
	assert.deepEqual(block({ x: 0, y: 0, width: 4, height: 6 }, 0.5), { mass: 12, x: 2, y: 3 });
	assert.equal(block({ x: 0, y: 0, width: 0, height: 6 }), NONE);
	assert.equal(block({ x: 0, y: 0, width: -4, height: 6 }), NONE);
});
