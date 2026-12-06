import { combined, NONE, type Weight } from './weight.ts';

/*
 * Weighing text without drawing it: each letter is weighed once, for one font at one size, and
 * kept in a table; a line's weight is then its letters' weights added up along the line. The
 * caller lays the text out (its own way, or a layout library's) and says where each line
 * stands; this only adds.
 */

/** A letter as it was weighed: how far it moves the pen on, and its ink, from where the pen stood on the baseline. */
export type Glyph = { advance: number; ink: Weight };

/** Letters of one font at one size, by the character (a code point, or a cluster the caller weighs as one). */
export type Glyphs = ReadonlyMap<string, Glyph>;

/** A line of text as it was laid out: its text, where its pen starts on its baseline, and, if known, its width. */
export type Line = { text: string; x: number; baseline: number; width?: number };

/**
 * The characters of the lines that the table does not have yet, each once, in the order they
 * come. Weigh these and add them before `inked`; a character not in the table weighs nothing
 * and takes no room.
 */
export function missing(lines: Iterable<Line>, glyphs: Glyphs): string[] {
	const out = new Set<string>();
	for (const line of lines) for (const char of line.text) if (!glyphs.has(char)) out.add(char);
	return [...out];
}

/**
 * Where the ink of the lines is. A line that says its width is stretched or squeezed to it,
 * the room spread evenly over its letters: that is what kerning and the layout's own rounding
 * did to it, near enough.
 */
export function inked(lines: Iterable<Line>, glyphs: Glyphs): Weight {
	const parts: Weight[] = [];
	for (const line of lines) {
		const letters = [...line.text].map((char) => glyphs.get(char));
		const natural = letters.reduce((sum, g) => sum + (g?.advance ?? 0), 0);
		const scale = line.width !== undefined && natural > 0 ? line.width / natural : 1;
		let pen = line.x;
		for (const g of letters) {
			if (!g) continue;
			if (g.ink.mass > 0)
				parts.push({ mass: g.ink.mass, x: pen + g.ink.x * scale, y: line.baseline + g.ink.y });
			pen += g.advance * scale;
		}
	}
	return parts.length ? combined(parts) : NONE;
}
