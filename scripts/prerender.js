// Renders the page to static HTML after the build, so the content is there
// before any JavaScript runs (and for search engines and link previews).
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { render } from '../.ssr/entry-server.js';

const files = await readdir('dist/assets');
const find = (pattern) => {
  const file = files.find((f) => pattern.test(f));
  if (!file) throw new Error(`No built asset matches ${pattern}`);
  return `./assets/${file}`;
};

const fonts = [/^big-shoulders-latin-opsz.*\.woff2$/, /^instrument-sans-latin-wght.*\.woff2$/]
  .map((p) => `<link rel="preload" href="${find(p)}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ');

// The server build writes asset URLs its own way; point them at the client build.
const app = render().replace(/(src|href)="[^"]*?([^"/]+\.(?:webp|svg))"/g, (_, attr, file) => {
  if (!files.includes(file)) throw new Error(`${file} is in the page but not in dist/assets`);
  return `${attr}="./assets/${file}"`;
});

const page = await readFile('dist/index.html', 'utf8');
if (!page.includes('<!--app-->')) throw new Error('dist/index.html has no <!--app--> placeholder');
await writeFile('dist/index.html', page.replace('<!--app-->', () => app).replace('</title>', `</title>\n    ${fonts}`));
await rm('.ssr', { recursive: true });
console.log('Prerendered dist/index.html');
