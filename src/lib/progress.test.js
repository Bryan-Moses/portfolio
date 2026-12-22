import { expect, test } from 'vitest';
import { LANDED, progressAt, textAt } from './progress';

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

test('text is solid while it stands still, and there is never a gap with nothing to read', () => {
  holds.forEach(([from, to], i) => {
    expect(textAt(from, i, holds)).toBe(1);
    expect(textAt(to, i, holds)).toBe(1);
  });
  for (let y = 0; y < 4000; y += 10) {
    expect(Math.max(...holds.map((_, i) => textAt(y, i, holds)))).toBeGreaterThan(0.5);
  }
});

test('steps with no hold do not break the maths', () => {
  const tight = [[1000, 1000], [1000, 1000]];
  for (const y of [0, 1000, 2000]) {
    expect(progressAt(y, 0, tight)).not.toBeNaN();
    expect(textAt(y, 0, tight)).not.toBeNaN();
  }
});
