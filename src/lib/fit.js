// Where the glass stack and its tooltip go. Lengths are in slab units until `size` turns them into pixels.

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const TILT = 0.5; // how far the stack leans towards you, in radians
const FLAT = Math.cos(TILT); // what is left of an upright length once it leans
export const LAYERS = 5;

const ACROSS = 4.5; // corner to corner, with the chosen layer a little larger
const ABOVE = 1.7; // from the middle of the top layer to the highest thing on it
const BELOW = 2.05; // from the middle of the bottom layer to the end of the thread
const LABEL = 0.62; // what the top label needs when the heading is beside the stack instead of over it
const TIGHT = 1.15; // between two layers
const LOOSE = 1.75;

/**
 * Fits the stack between `top` and `bottom`, no wider than `width`. When the heading is `beside` it, only
 * the top layer's label has to clear `top`. Returns pixels per slab unit, the gap between layers in slab
 * units, and the height of the middle layer in pixels.
 */
export function fitStack({ width, top, bottom, beside }) {
  const above = beside ? LABEL : ABOVE;
  const rise = (LAYERS - 1) * FLAT;
  const room = Math.max(1, bottom - top);
  const size = Math.min(width / ACROSS, room / (rise * TIGHT + above + BELOW));
  const gap = clamp((room / size - above - BELOW) / rise, TIGHT, LOOSE);
  // Beside the heading it is centred in its space. Under it, it stays close to the heading.
  const spare = beside ? room - (rise * gap + above + BELOW) * size : 0;
  return { size, gap, middle: top + spare / 2 + (above + (rise * gap) / 2) * size };
}

/** Puts a tooltip `tall` pixels high beside `anchor`, inside `from` and `to`, with its tip still on the anchor. */
export function placeTip({ anchor, tall, from, to }) {
  const top = Math.max(from, Math.min(anchor - tall * 0.4, to - tall));
  return { top, tip: clamp(anchor - top, 32, Math.max(32, tall - 32)) };
}

/**
 * How high each layer sits, in slab units from the middle. `lit` says how chosen each one is, from 0 to 1.
 * A chosen layer pushes the ones over it away, and the stack stays as tall as it was.
 */
export function spread(lit, gap, extra = 0.55) {
  const heights = [0];
  for (let i = 1; i < lit.length; i++) heights.push(heights[i - 1] + gap + lit[i - 1] * extra);
  const total = heights.at(-1);
  const whole = gap * (lit.length - 1);
  return heights.map((h) => (h / total) * whole - whole / 2);
}
