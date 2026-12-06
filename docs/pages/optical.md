A thing centred in its box by measure does not always look centred. A play triangle carries
its weight on its flat side, an up triangle at its foot, a star in its body below its top
point; two lines under a logo, the second one short, lean to the left of the logo's axis. The
eye puts the middle where the ink is. This tool says where that is, and how far to move the
thing so that it looks centred.

It reads no screen. You draw each letter once, for one font at one size, on a canvas of your
own, and hand in its pixels; `weighed` says how much ink they hold and where its middle lies.
Kept in a table, the letters weigh any text laid out in that font by addition alone: say where
each line stands (from the DOM, or from a layout library that measures text without it), and
`inked` adds them up. `offset` turns the ink's middle into the move.

```ts
import { inked, missing, offset, weighed, type Glyph } from '@klementine/hyades/optical';

const glyphs = new Map<string, Glyph>();
// A play key: one glyph in a round key of 64 × 64, its pen where the browser put it.
const lines = [{ text: '▶', x: 18, baseline: 46, width: 28 }];

// Each letter not weighed yet: drawn once, its pixels weighed (here at 4× its size).
for (const char of missing(lines, glyphs)) {
	ctx.clearRect(0, 0, 192, 192);
	ctx.fillText(char, 64, 128); // the pen on the baseline at (64, 128)
	const ink = weighed(ctx.getImageData(0, 0, 192, 192));
	glyphs.set(char, {
		advance: ctx.measureText(char).width / 4,
		ink: { mass: ink.mass / 16, x: (ink.x - 64) / 4, y: (ink.y - 128) / 4 }
	});
}

const ink = inked(lines, glyphs); // { mass, x, y }: where the triangle's ink is, in the key
const move = offset(ink, { width: 64, height: 64 }); // { x, y }: move the glyph by this
```

- **Which middle is yours to choose.** The tool says where the ink lies; what is centred by
  its ink and what by its box is the app's call, thing by thing. A block of lines alone in a
  card is read by the room around it, which should be the same on every side: centre it by
  its box. The same lines under a logo are read against the logo's axis: move them towards it
  by their ink, along the line only (use the move's `x` and leave its `y`).
- **Weights add like masses.** A `Weight` is `{ mass, x, y }`; `combined` balances several,
  `shifted` moves one, `block` weighs a solid box (an icon or a picture you did not draw as
  a letter) without its pixels.
- **Ink is what stands out.** On a transparent ground a pixel weighs its alpha. Given the
  ground's colour, `weighed` weighs each pixel by how far its lightness is from the ground's,
  so light ink on a dark ground weighs as dark ink on a light one, and grey ink less.
- **Part of the way.** The eye settles between the box's middle and the ink's, so `offset`
  moves `PULL` (0.4) of the way unless you pass another. At 1 the ink's middle sits on the
  box's, which looks too far.
- **It stays in its box.** Pass where the shape stands now (a `Rect`, with whatever room
  around it you want kept free) as the fourth argument, and the move stops at the box's edge.
- **Letters as a reader sees them.** The table's keys and the text are cut the same way: by
  code point unless you pass a `split` to `missing` and `inked`. Pass one that cuts into
  clusters (`Intl.Segmenter` with `granularity: 'grapheme'`) and an accent written as its own
  code point, or an emoji joined from several, is weighed as the one letter it is drawn as.
- **Kerning, near enough.** A line that says its `width` has the difference to its letters'
  own advances spread evenly over them.

The page "Optical middle" of [the demo](../../demo/) sets a play key, an up key, a star and a
logo with lines under it side by side, centred by measure and by eye, with the pull on a
slider, and under them a list alone in a card, centred by measure. Its code is
`examples/demo/src/optical.ts` in the repository.

## Not there yet

- weighing a picture or an SVG in the same pass as the text (`block` stands in for them)
- letters that change shape beside each other (scripts that join, ligatures): each is weighed
  alone
- a model of perception beyond ink against ground: colour, saturation and size weigh only as
  lightness does
