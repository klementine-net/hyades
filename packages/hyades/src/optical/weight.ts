/*
 * Visual weight as numbers: how much ink there is, and where its middle lies. A weight is a
 * point with a mass; weights add up like masses do, so a paragraph's weight is the sum of its
 * letters', and a list's the sum of its lines' and its bullets'.
 *
 * Units are the caller's: positions in whatever coordinates it lays out in, mass in square
 * units of fully covered ink (a pixel of solid ink weighs 1, a half-covered pixel 0.5).
 */

/** Ink at a point: how much of it (`mass`) and where its middle is (`x`, `y`). */
export type Weight = { mass: number; x: number; y: number };

/** No ink at all. Its point means nothing; adding it changes nothing. */
export const NONE: Weight = { mass: 0, x: 0, y: 0 };

/** The weights together: their masses added, their middle where they balance. */
export function combined(weights: Iterable<Weight>): Weight {
	let mass = 0;
	let x = 0;
	let y = 0;
	for (const w of weights) {
		if (!(w.mass > 0)) continue;
		mass += w.mass;
		x += w.x * w.mass;
		y += w.y * w.mass;
	}
	return mass > 0 ? { mass, x: x / mass, y: y / mass } : NONE;
}

/** The same ink, moved by `dx` and `dy`. */
export function shifted(weight: Weight, dx: number, dy: number): Weight {
	return weight.mass > 0 && (dx !== 0 || dy !== 0)
		? { mass: weight.mass, x: weight.x + dx, y: weight.y + dy }
		: weight;
}

/**
 * A solid block of ink: a bullet drawn as a shape, an icon, a picture. `density` says how much
 * of the block is ink (1, all of it; a picture that is mostly light, less), so the caller can
 * weigh what it did not draw as letters without reading its pixels.
 */
export function block(
	box: { x: number; y: number; width: number; height: number },
	density = 1
): Weight {
	const mass = Math.max(0, box.width) * Math.max(0, box.height) * Math.max(0, density);
	return mass > 0 ? { mass, x: box.x + box.width / 2, y: box.y + box.height / 2 } : NONE;
}
