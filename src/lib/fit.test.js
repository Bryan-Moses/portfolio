import { expect, test } from 'vitest';
import { layers } from '../data';
import { TILT, fitStack, placeTip, spread } from './fit';
import { SLABS } from './slabs';

const flat = Math.cos(TILT);

test('every layer in the copy has a slab, in the same order, and automation is the thread', () => {
  const slabs = SLABS.map((s) => s.id).reverse(); // drawn from the bottom up
  expect(layers.map((l) => l.id)).toEqual([...slabs, 'automation']);
});

test('the stack stays inside its space, wherever the heading is', () => {
  for (const beside of [true, false]) {
    for (const width of [230, 420, 900]) {
      for (const [top, bottom] of [[120, 420], [180, 820], [110, 790]]) {
        const { size, gap, middle } = fitStack({ width, top, bottom, beside });
        expect(size * 4.5).toBeLessThanOrEqual(width + 0.01);
        expect(middle - 2 * gap * flat * size).toBeGreaterThanOrEqual(top);
        expect(middle + (2 * gap * flat + 2) * size).toBeLessThanOrEqual(bottom + 0.01);
      }
    }
  }
});

test('the tooltip stays inside the section and points at its layer', () => {
  for (const anchor of [100, 400, 770]) {
    const { top, tip } = placeTip({ anchor, tall: 380, from: 24, to: 810 });
    expect(top).toBeGreaterThanOrEqual(24);
    expect(top + 380).toBeLessThanOrEqual(810);
    expect(top + tip).toBeCloseTo(anchor);
  }
});

test('the tip stays off the rounded corners when its layer is at the very edge', () => {
  expect(placeTip({ anchor: 805, tall: 380, from: 24, to: 810 }).tip).toBe(380 - 32);
  expect(placeTip({ anchor: 26, tall: 380, from: 24, to: 810 }).tip).toBe(32);
});

test('a tooltip taller than its space starts at the top', () => {
  expect(placeTip({ anchor: 300, tall: 900, from: 24, to: 600 }).top).toBe(24);
});

test('choosing a layer opens the space over it without making the stack taller', () => {
  const shut = spread([0, 0, 0, 0, 0], 1.2);
  const open = spread([0, 1, 0, 0, 0], 1.2);
  expect(open[2] - open[1]).toBeGreaterThan(shut[2] - shut[1]);
  expect(open.at(-1) - open[0]).toBeCloseTo(shut.at(-1) - shut[0]);
});
