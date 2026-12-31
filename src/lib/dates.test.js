import { expect, test } from 'vitest';
import { chartEnd, toMonths } from './dates';

const first = toMonths([2027, 1]);

test('the career chart runs to the end of the current month', () => {
  expect(chartEnd(first, new Date(2027, 5, 15))).toBe(toMonths([2027, 7]));
  expect(chartEnd(first, new Date(2027, 11, 31))).toBe(toMonths([2028, 1]));
});

test('it never ends before the prerendered chart does', () => {
  expect(chartEnd(first, new Date(2026, 11, 31))).toBe(first);
  expect(chartEnd(first, new Date(2001, 0, 1))).toBe(first);
});
