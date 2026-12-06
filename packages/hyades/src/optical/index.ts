/*
 * The optical middle without a screen: where the ink of a thing lies, and how far to move the
 * thing so that it looks centred, not only measures so. In plain TypeScript: it draws nothing
 * and reads no screen; whoever uses it draws each letter once, hands in the pixels, says where
 * its lines stand, and moves what it drew. README.md says what is here and what is not yet.
 */
export { block, combined, NONE, shifted, type Weight } from './weight.ts';
export { weighed, type Pixels, type Rgb } from './pixels.ts';
export { inked, missing, type Glyph, type Glyphs, type Line, type Split } from './text.ts';
export { offset, PULL, type Rect } from './center.ts';
