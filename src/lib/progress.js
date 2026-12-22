// Where the stack is for a given scroll position. `holds` has a [from, to] pair for each step: the
// scroll positions between which its text stands still.

const DRIFT = 0.12; // how much of a step still plays while its text stands still
// The stack section slides in over the hero. Up to here it is still arriving, and the stack stays closed.
export const LANDED = 0.35;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);

/** 0 when the scroll is at `start`, then 1 for the first step, 2 for the second and so on. */
export function progressAt(y, start, holds) {
  const points = [[start, 0]];
  holds.forEach(([from, to], i) => {
    const last = i === holds.length - 1;
    points.push([from, i ? i + 1 - DRIFT : LANDED], [to, i + 1 + (last ? 0 : DRIFT)]);
  });
  for (let i = 1; i < points.length; i++) {
    const [y0, p0] = points[i - 1];
    const [y1, p1] = points[i];
    if (y < y1) return p0 + (p1 - p0) * clamp01((y - y0) / (y1 - y0));
  }
  return holds.length;
}

/** Progress as the picture should follow it: slowing into each step, and closed until it has landed. */
export function settle(p, last) {
  if (p < 1) return smooth(clamp01((p - LANDED) / (1 - LANDED)));
  const i = Math.min(Math.floor(p), last - 1);
  return i + smooth(p - i);
}

/** Which side the stack is on, from 1 (right) to -1 (left). It stays opposite the text, and starts on the right. */
export function sideAt(settled) {
  const side = (step) => (step === 0 || step % 2 ? 1 : -1);
  const i = Math.floor(settled);
  return side(i) + (side(i + 1) - side(i)) * (settled - i);
}

/** How visible a step's text is. Each one fades out as the next fades in, faintest as the stack passes between them. */
export function textAt(y, i, holds) {
  const [from, to] = holds[i];
  let show = 1;
  if (i > 0) {
    const gap = Math.max(1, from - holds[i - 1][1]);
    show = Math.min(show, clamp01((y - (from - gap * 0.58)) / (gap * 0.36)));
  }
  if (i < holds.length - 1) {
    const gap = Math.max(1, holds[i + 1][0] - to);
    show = Math.min(show, clamp01((to + gap * 0.58 - y) / (gap * 0.36)));
  }
  return show;
}
