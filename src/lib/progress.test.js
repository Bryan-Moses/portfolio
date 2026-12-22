import { expect, test } from 'vitest';
import film from '../assets/film.json';
import { layers } from '../data';
import { LANDED, createSpring, progressAt, settle, sideAt, textAt } from './progress';

const holds = [[1000, 1400], [2000, 2400], [3000, 3400]];

test('later steps are in the middle of their hold at a whole number, and the last one ends on it', () => {
  expect(progressAt(2200, 0, holds)).toBeCloseTo(2);
  expect(progressAt(3400, 0, holds)).toBe(3);
});

test('the stack opens while the first text stands still, not while the section slides in', () => {
  expect(progressAt(1000, 0, holds)).toBeCloseTo(LANDED);
  expect(progressAt(1400, 0, holds)).toBeGreaterThan(1);
});

test('progress runs from 0 to the last step and never goes back', () => {
  expect(progressAt(-500, 0, holds)).toBe(0);
  expect(progressAt(9000, 0, holds)).toBe(3);
  let before = 0;
  for (let y = -100; y < 4000; y += 10) {
    const p = progressAt(y, 0, holds);
    expect(p).toBeGreaterThanOrEqual(before);
    before = p;
  }
});

test('text is solid while it stands still, and never all gone', () => {
  holds.forEach(([from, to], i) => {
    expect(textAt(from, i, holds)).toBe(1);
    expect(textAt(to, i, holds)).toBe(1);
  });
  for (let y = 0; y < 4000; y += 10) {
    expect(Math.max(...holds.map((_, i) => textAt(y, i, holds)))).toBeGreaterThan(0.2);
  }
});

test('steps with no hold do not break the maths', () => {
  const tight = [[1000, 1000], [1000, 1000]];
  for (const y of [0, 1000, 2000]) {
    expect(progressAt(y, 0, tight)).not.toBeNaN();
    expect(textAt(y, 0, tight)).not.toBeNaN();
  }
});

test('the picture is closed until it lands, sits on each step and ends on the last', () => {
  expect(settle(0, 3)).toBe(0);
  expect(settle(LANDED, 3)).toBe(0);
  for (const step of [1, 2, 3]) expect(settle(step, 3)).toBeCloseTo(step);
  let before = 0;
  for (let p = 0; p <= 3; p += 0.01) {
    expect(settle(p, 3)).toBeGreaterThanOrEqual(before);
    before = settle(p, 3);
  }
});

test('the picture never stops between the first step and the last, and never races', () => {
  let slowest = Infinity;
  let fastest = 0;
  for (let y = 1400; y < 3000; y += 10) {
    const moved = settle(progressAt(y + 10, 0, holds), 3) - settle(progressAt(y, 0, holds), 3);
    slowest = Math.min(slowest, moved);
    fastest = Math.max(fastest, moved);
  }
  expect(slowest).toBeGreaterThan(0);
  expect(fastest / slowest).toBeLessThan(10);
});

test('the spring reaches its target without overshooting, however long the frames are', () => {
  for (const frame of [1 / 144, 1 / 60, 1 / 10]) {
    const spring = createSpring();
    let at = 0;
    for (let t = 0; t < 2; t += frame) {
      const next = spring.step(at, 100, frame);
      expect(next).toBeGreaterThanOrEqual(at);
      expect(next).toBeLessThanOrEqual(100);
      at = next;
    }
    expect(at).toBeCloseTo(100, 1);
  }
});

test('the stack starts on the right and is always across from the text', () => {
  expect([0, 1, 2, 3, 4, 5, 6].map(sideAt)).toEqual([1, 1, -1, 1, -1, 1, -1]);
  expect(sideAt(1.5)).toBeCloseTo(0);
});

test('the film has a frame for the closed stack and one for every step, in order', () => {
  expect(film.frames).toHaveLength(layers.length + 1);
  expect(film.frames).toEqual([...film.frames].sort((a, b) => a - b));
});
