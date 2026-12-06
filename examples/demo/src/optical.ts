import {
	combined,
	inked,
	missing,
	offset,
	weighed,
	type Glyph,
	type Line,
	type Rgb,
	type Split,
	type Weight
} from '@klementine/hyades/optical';

/*
 * The page "Optical middle" of the demo: Hyades' optical tool, in plain DOM. The tool only adds
 * numbers; everything it is handed is found here: each letter drawn once on a canvas and
 * weighed, where the browser laid out each line, and how far each run of text stands out from
 * its ground. Then the content of every `.frame.optical` is moved by what `offset` says.
 */

// The least room the move leaves between the content and its frame's edge.
const ROOM = 16;

// Letters are drawn this many times their size, so a small letter still has pixels to weigh.
const DETAIL = 4;

// Text is cut into what a reader sees as one letter: an accent written as its own code point
// stays with its letter, an emoji joined from several stays one.
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const clusters: Split = (text) => Array.from(graphemes.segment(text), (s) => s.segment);

const canvas = document.createElement('canvas');
const pen = canvas.getContext('2d', { willReadFrequently: true })!;

// One table of letters per font, as CSS says it (`style weight size family`).
const tables = new Map<string, Map<string, Glyph>>();
// How far above its box's top a font's baseline lies, per font.
const ascents = new Map<string, number>();

function fontOf(style: CSSStyleDeclaration, scale = 1): string {
	const size = parseFloat(style.fontSize) * scale;
	return `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
}

/** Draws each letter the table lacks, weighs its pixels, and keeps it. */
function weighLetters(style: CSSStyleDeclaration, lines: Line[]): Map<string, Glyph> {
	const font = fontOf(style);
	let table = tables.get(font);
	if (!table) tables.set(font, (table = new Map()));
	const size = parseFloat(style.fontSize) * DETAIL;
	for (const char of missing(lines, table, clusters)) {
		canvas.width = canvas.height = Math.ceil(size * 3);
		pen.font = fontOf(style, DETAIL);
		pen.textBaseline = 'alphabetic';
		pen.fillStyle = '#000';
		pen.fillText(char, size, size * 2);
		const ink = weighed(pen.getImageData(0, 0, canvas.width, canvas.height));
		table.set(char, {
			advance: pen.measureText(char).width / DETAIL,
			ink: {
				mass: ink.mass / DETAIL ** 2,
				x: ink.mass > 0 ? (ink.x - size) / DETAIL : 0,
				y: ink.mass > 0 ? (ink.y - size * 2) / DETAIL : 0
			}
		});
	}
	return table;
}

function ascentOf(style: CSSStyleDeclaration): number {
	const font = fontOf(style);
	let ascent = ascents.get(font);
	if (ascent === undefined) {
		pen.font = font;
		ascent = pen.measureText('Hg').fontBoundingBoxAscent;
		ascents.set(font, ascent);
	}
	return ascent;
}

function rgb(color: string): Rgb {
	const [r, g, b] = color.match(/[\d.]+/g)!.map(Number);
	return [r, g, b];
}

/** How much a pixel of `color` stands out from `ground`: 1 for black on white, less for grey. */
function contrast(color: string, ground: string): number {
	const [r, g, b] = rgb(color);
	return weighed({ width: 1, height: 1, data: [r, g, b, 255] }, rgb(ground)).mass;
}

/**
 * Where the ink of `content` lies, in its frame's own coordinates (from the top left of the
 * frame's inside). Each text node is cut into lines where the browser broke it.
 */
function inkOf(frame: HTMLElement, content: HTMLElement): Weight {
	const inside = frame.getBoundingClientRect();
	const left = inside.left + frame.clientLeft;
	const top = inside.top + frame.clientTop;
	const ground = getComputedStyle(frame).backgroundColor;
	const parts: Weight[] = [];
	const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		const style = getComputedStyle(node.parentElement!);
		const lines: Line[] = [];
		let line: (Line & { right: number; top: number }) | undefined;
		let at = 0;
		for (const char of clusters(node.textContent ?? '')) {
			range.setStart(node, at);
			range.setEnd(node, (at += char.length));
			const rect = range.getClientRects()[0];
			// Whitespace the browser folded away takes no room.
			if (!rect || rect.width === 0) continue;
			if (!line || Math.abs(rect.top - line.top) > 1) {
				line = {
					text: '',
					x: rect.left - left,
					baseline: rect.top - top + ascentOf(style),
					right: rect.right,
					top: rect.top
				};
				lines.push(line);
			}
			line.text += char;
			line.right = rect.right;
			line.width = rect.right - left - line.x;
		}
		if (!lines.length) continue;
		const ink = inked(lines, weighLetters(style, lines), clusters);
		// Quiet text weighs less than ink: its weight times how far it stands out.
		parts.push({ ...ink, mass: ink.mass * contrast(style.color, ground) });
	}
	return combined(parts);
}

function mark(frame: HTMLElement, kind: 'box' | 'axis' | 'ink', x: number, y: number) {
	let el = frame.querySelector<HTMLElement>(`:scope > .mark-${kind}`);
	if (!el) {
		el = document.createElement('span');
		el.className = `mark-${kind}`;
		el.setAttribute('aria-hidden', 'true');
		frame.append(el);
	}
	el.style.left = `${x}px`;
	el.style.top = `${y}px`;
}

const pullInput = document.querySelector<HTMLInputElement>('#pull')!;
const pullValue = document.querySelector<HTMLOutputElement>('#pull-value')!;
const marksInput = document.querySelector<HTMLInputElement>('#marks')!;
const page = document.querySelector<HTMLElement>('#panel-optical')!;
const frames = [...page.querySelectorAll<HTMLElement>('.frame')];

function place() {
	const pull = Number(pullInput.value);
	pullValue.value = pull.toFixed(2);
	page.classList.toggle('marks', marksInput.checked);
	// Behind another tab the page has no size: it is placed when it comes to the front.
	if (page.hidden) return;
	for (const frame of frames) {
		const content = frame.querySelector<HTMLElement>('.ink')!;
		// Measure where the content stands by measure, then move it.
		content.style.translate = '';
		const box = { width: frame.clientWidth, height: frame.clientHeight };
		const ink = inkOf(frame, content);
		// Where the content stands, with room around it that the move leaves free.
		const inside = frame.getBoundingClientRect();
		const own = content.getBoundingClientRect();
		const bounds = {
			x: own.left - inside.left - frame.clientLeft - ROOM,
			y: own.top - inside.top - frame.clientTop - ROOM,
			width: own.width + ROOM * 2,
			height: own.height + ROOM * 2
		};
		const move = frame.classList.contains('optical')
			? offset(ink, box, pull, bounds)
			: { x: 0, y: 0 };
		// Lines under a logo line up with the logo's axis: they move along it only.
		const alongAxis = frame.dataset.axis === 'x';
		if (alongAxis) move.y = 0;
		content.style.translate = `${move.x}px ${move.y}px`;
		if (alongAxis) mark(frame, 'axis', box.width / 2, 0);
		else mark(frame, 'box', box.width / 2, box.height / 2);
		mark(frame, 'ink', ink.x + move.x, ink.y + move.y);
	}
}

pullInput.addEventListener('input', place);
marksInput.addEventListener('change', place);
// Placed once the fonts are in, and again whenever the page changes size: also when its tab
// comes to the front and it is shown.
void document.fonts.ready.then(() => new ResizeObserver(() => place()).observe(page));
