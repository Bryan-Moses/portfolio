import { expect, test } from 'vitest';
import { render } from './entry-server';
import { certs, layers, navItems, roles, work } from './data';
import { bloom } from './lib/symbols';

const html = render();
const text = html.replace(/<!--.*?-->/g, '').replace(/&amp;/g, '&');

test('all content is in the prerendered page', () => {
  for (const item of [...layers, ...roles, ...work]) expect(text).toContain(item.title);
  for (const cert of certs) {
    expect(text).toContain(cert.code);
    expect(html).toContain(`href="${cert.href}"`);
  }
});

test('every dock link and career step points at a real section', () => {
  for (const { id } of [...navItems, ...roles]) expect(html).toContain(`id="${id}"`);
});

test('exactly one role is current, and roles are newest first', () => {
  expect(roles.filter((r) => !r.end)).toHaveLength(1);
  const starts = roles.map((r) => r.start[0] * 12 + r.start[1]);
  expect(starts).toEqual([...starts].sort((a, b) => b - a));
});

test('every layer has a tile in the hero bloom to fold into it', () => {
  expect([...new Set(bloom.map((t) => t.step))].sort()).toEqual(layers.map((_, i) => i + 1));
});
