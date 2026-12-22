import { expect, test } from 'vitest';
import { progressAt, textAt } from './progress';

const holds = [[1000, 1400], [2000, 2400], [3000, 3400]];

test('each step is in the middle of its hold at a whole number', () => {
  expect(progressAt(1200, 0, holds)).toBeCloseTo(1);
  expect(progressAt(2200, 0, holds)).toBeCloseTo(2);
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
