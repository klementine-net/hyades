import { NONE, type Weight } from './weight.ts';

/*
 * Weighing pixels: the caller draws something (a letter, an icon) and hands in what it got
 * back, row by row, four numbers a pixel (red, green, blue, alpha, 0 to 255), which is the
 * shape of a canvas's `getImageData`. Nothing here draws or reads a screen.
 *
 * A pixel weighs as much as it stands out from the ground: on a transparent ground, its
 * alpha; on a coloured one, how far its lightness is from the ground's. So light ink on a dark
 * ground weighs as much as dark ink on a light one.
 */

/** Pixels as a canvas hands them out: `width × height × 4` numbers, row by row. */
export type Pixels = { width: number; height: number; data: ArrayLike<number> };

/** A colour as red, green and blue, 0 to 255. */
export type Rgb = readonly [number, number, number];

/** Where the pixels' ink is, in pixels from their top left corner, with its middle at a pixel's middle. */
export function weighed(pixels: Pixels, ground?: Rgb): Weight {
	const { width, height, data } = pixels;
	const under = ground ? lightness(ground[0], ground[1], ground[2]) : 0;
	let mass = 0;
	let x = 0;
	let y = 0;
	for (let row = 0; row < height; row++) {
		for (let col = 0; col < width; col++) {
			const i = (row * width + col) * 4;
			const alpha = data[i + 3] / 255;
			if (alpha === 0) continue;
			let w = alpha;
			if (ground) {
				// The pixel laid over the ground, then how far it is from the ground's lightness.
				const over = (c: number, g: number) => c * alpha + g * (1 - alpha);
				const l = lightness(
					over(data[i], ground[0]),
					over(data[i + 1], ground[1]),
					over(data[i + 2], ground[2])
				);
				w = Math.abs(l - under);
			}
			if (w === 0) continue;
			mass += w;
			x += (col + 0.5) * w;
			y += (row + 0.5) * w;
		}
	}
	return mass > 0 ? { mass, x: x / mass, y: y / mass } : NONE;
}

// Relative lightness of an sRGB colour, 0 (black) to 1 (white), as the eye weighs the three.
function lightness(r: number, g: number, b: number): number {
	const linear = (c: number) => {
		const s = c / 255;
		return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}
