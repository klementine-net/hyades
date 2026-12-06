import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inked, missing, NONE, type Glyphs } from '../../src/optical/index.ts';

/*
 * Text weighed from a table of letters (src/optical/text.ts). A made-up font: every letter 10
 * wide; `I` a bar of ink 10 high in its middle, `.` a dot on the baseline, a space no ink.
 */
const glyphs: Glyphs = new Map([
	['I', { advance: 10, ink: { mass: 20, x: 5, y: -5 } }],
	['.', { advance: 10, ink: { mass: 4, x: 5, y: -1 } }],
	[' ', { advance: 10, ink: NONE }]
]);

test('a line weighs its letters, each where the pen put it', () => {
	assert.deepEqual(inked([{ text: 'I', x: 0, baseline: 20 }], glyphs), {
		mass: 20,
		x: 5,
		y: 15
	});
	// Two bars with a space between: the middle lies in the space.
	assert.deepEqual(inked([{ text: 'I I', x: 0, baseline: 20 }], glyphs), {
		mass: 40,
		x: 15,
		y: 15
	});
	// A line further right and down takes its ink with it.
	assert.deepEqual(inked([{ text: 'I', x: 100, baseline: 50 }], glyphs), {
		mass: 20,
		x: 105,
		y: 45
	});
});

test('lines weigh together; a long line pulls the middle its way', () => {
	const w = inked(
		[
			{ text: 'IIII', x: 0, baseline: 20 },
			{ text: 'I', x: 0, baseline: 40 }
		],
		glyphs
	);
	assert.equal(w.mass, 100);
	// Four bars at 5, 15, 25, 35 and one at 5: (80 + 5) × 20 / 100.
	assert.equal(w.x, 17);
	assert.equal(w.y, 19);
});

test('a line that says its width spreads the difference over its letters', () => {
	// Natural width 30, laid out at 60: every advance and every ink position doubles along the line.
	assert.deepEqual(inked([{ text: 'I I', x: 0, baseline: 20, width: 60 }], glyphs), {
		mass: 40,
		x: 30,
		y: 15
	});
	// A line of spaces alone has no ink, whatever its width.
	assert.equal(inked([{ text: '   ', x: 0, baseline: 0, width: 99 }], glyphs), NONE);
	assert.equal(inked([], glyphs), NONE);
});

test('the characters not weighed yet are named once each, and weigh nothing until they are', () => {
	const lines = [
		{ text: 'I x y', x: 0, baseline: 20 },
		{ text: 'yx.', x: 0, baseline: 40 }
	];
	assert.deepEqual(missing(lines, glyphs), ['x', 'y']);
	assert.deepEqual(missing([{ text: 'I.', x: 0, baseline: 0 }], glyphs), []);
	// Unknown letters take no room: the I after them stands where the pen started.
	assert.deepEqual(inked([{ text: 'xxI', x: 0, baseline: 20 }], glyphs), {
		mass: 20,
		x: 5,
		y: 15
	});
	// A character beyond one UTF-16 unit is one letter.
	assert.deepEqual(missing([{ text: 'I😀', x: 0, baseline: 0 }], glyphs), ['😀']);
});

test('a cluster is one letter when the caller cuts the text into clusters', () => {
	// é written as e and a combining accent, and weighed as one.
	const accented = 'e\u0301';
	const table: Glyphs = new Map([[accented, { advance: 10, ink: { mass: 12, x: 5, y: -6 } }]]);
	const line = { text: `${accented}${accented}`, x: 0, baseline: 20 };
	const clusters = (text: string) =>
		Array.from(
			new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text),
			(s) => s.segment
		);
	assert.deepEqual(missing([line], table, clusters), []);
	assert.deepEqual(inked([line], table, clusters), { mass: 24, x: 10, y: 14 });
	// Cut by code point, which is what happens unless the caller says, the key never matches.
	assert.deepEqual(missing([line], table), ['e', '\u0301']);
	assert.equal(inked([line], table), NONE);
});
