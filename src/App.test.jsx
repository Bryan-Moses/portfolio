import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { render } from './entry-server';
import { certs, layers, navItems, profile, roles, work } from './data';

const html = render();
const text = html.replace(/<!--.*?-->/g, '').replace(/&amp;/g, '&');

test('all content is in the prerendered page', () => {
  for (const item of [...layers, ...roles, ...work]) expect(text).toContain(item.title);
  for (const cert of certs) {
    expect(text).toContain(cert.code);
    expect(html).toContain(`href="${cert.href}"`);
  }
});

test('without JavaScript every layer is open, with nothing to click', () => {
  for (const { body, tools } of layers) for (const line of [body, ...tools]) expect(text).toContain(line);
  expect(html).not.toContain('hidden=""');
  expect(html).not.toContain('layer-label');
});

test('every dock link and career step points at a real section', () => {
  for (const { id } of [...navItems, ...roles]) expect(html).toContain(`id="${id}"`);
});

test('exactly one role is current, and roles are newest first', () => {
  expect(roles.filter((r) => !r.end)).toHaveLength(1);
  const starts = roles.map((r) => r.start[0] * 12 + r.start[1]);
  expect(starts).toEqual([...starts].sort((a, b) => b - a));
});

test('the résumé is linked and is really there', () => {
  expect(html).toContain(`href="${profile.resume}"`);
  expect(existsSync(`public/${profile.resume}`)).toBe(true);
});
