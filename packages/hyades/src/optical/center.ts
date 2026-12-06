import type { Weight } from './weight.ts';

/*
 * From weight to place: how far to move a thing so that it looks centred in its box. The box's
 * middle is where it is centred by measure; its ink's middle is where the eye puts its weight.
 * The eye settles between the two, so the move goes only part of the way, and never so far
 * that the thing leaves its box.
 */

/** How far of the way from the box's middle to the ink's the move goes, unless the caller says. */
export const PULL = 0.4;

/** A rectangle in the box's coordinates: from the top left of its inside. */
export type Rect = { x: number; y: number; width: number; height: number };

/**
 * The move that makes ink look centred in a box of `width` × `height` whose top left corner is
 * where the ink's coordinates start: the box's middle less the ink's middle, times `pull` (0,
 * no move; 1, the ink's middle on the box's). No ink, no move.
 *
 * Given where the thing stands now (`content`), the move keeps it inside the box: a long line
 * goes up to the box's edge and no further. A thing wider or taller than its box is centred by
 * measure along that way.
 */
export function offset(
	ink: Weight,
	box: { width: number; height: number },
	pull = PULL,
	content?: Rect
): { x: number; y: number } {
	if (!(ink.mass > 0)) return { x: 0, y: 0 };
	let x = (box.width / 2 - ink.x) * pull;
	let y = (box.height / 2 - ink.y) * pull;
	if (content) {
		x = within(x, -content.x, box.width - content.x - content.width);
		y = within(y, -content.y, box.height - content.y - content.height);
	}
	return { x, y };
}

// `move` held between `least` and `most`; where there is no room between them, the middle.
// Adding 0 turns a -0 (from a bound at 0) into 0.
function within(move: number, least: number, most: number): number {
	if (least > most) return (least + most) / 2 + 0;
	return Math.min(most, Math.max(least, move)) + 0;
}
