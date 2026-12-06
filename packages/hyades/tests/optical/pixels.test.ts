import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NONE, weighed, type Pixels } from '../../src/optical/index.ts';

/* Pixels weighed (src/optical/pixels.ts), on small pictures written out by hand. */

/** A picture from rows of characters: `#` ink, `+` half-covered ink, `.` nothing; ink in `rgb`. */
function picture(rows: string[], rgb: [number, number, number] = [0, 0, 0]): Pixels {
	const height = rows.length;
	const width = rows[0].length;
	const data = new Uint8ClampedArray(width * height * 4);
	rows.forEach((row, y) =>
		[...row].forEach((c, x) => {
			const i = (y * width + x) * 4;
			data.set([...rgb, c === '#' ? 255 : c === '+' ? 128 : 0], i);
		})
	);
	return { width, height, data };
}

test('ink on a transparent ground weighs its coverage, with its middle at the pixels’ middles', () => {
	assert.deepEqual(weighed(picture(['#...'])), { mass: 1, x: 0.5, y: 0.5 });
	assert.deepEqual(weighed(picture(['....', '...#'])), { mass: 1, x: 3.5, y: 1.5 });
	// An L: three pixels down the left, two more along the foot.
	const l = weighed(picture(['#..', '#..', '###']));
	assert.equal(l.mass, 5);
	assert.ok(Math.abs(l.x - 1.1) < 1e-9);
	assert.ok(Math.abs(l.y - 1.9) < 1e-9);
	// A half-covered pixel weighs about half.
	assert.ok(Math.abs(weighed(picture(['+'])).mass - 128 / 255) < 1e-9);
	assert.equal(weighed(picture(['...'])), NONE);
});

test('on a ground, a pixel weighs as much as it stands out from it, light on dark as dark on light', () => {
	const dark = weighed(picture(['#.'], [255, 255, 255]), [0, 0, 0]);
	const light = weighed(picture(['#.'], [0, 0, 0]), [255, 255, 255]);
	assert.ok(Math.abs(dark.mass - 1) < 1e-9);
	assert.deepEqual(light, dark);
	// Ink the colour of the ground is not there.
	assert.equal(weighed(picture(['##'], [40, 40, 40]), [40, 40, 40]), NONE);
	// Grey ink on white weighs less than black ink on white.
	const grey = weighed(picture(['#'], [128, 128, 128]), [255, 255, 255]);
	assert.ok(grey.mass > 0.5 && grey.mass < 1);
});
