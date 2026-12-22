# bryanmoses.dev

My portfolio. React and Vite, with a three.js glass stack you can click through and a small Conditional Access simulator.

## Run it

```bash
npm install
npm run dev
```

## Update the content

All the copy (jobs, certifications, projects, links) is in `src/data.js`. The page title,
description and structured data for search engines are in `index.html`.

## Publish

```bash
npm run deploy
```

This runs the tests, builds the site into `dist` and pushes it to the `gh-pages` branch, which
GitHub Pages serves at bryanmoses.dev.

## Where things are

| Path | What it does |
| --- | --- |
| `src/data.js` | All site content |
| `src/lib/loop.js` | The hero's floating glass tiles, as a looping clip. For wide windows |
| `src/lib/bloom.js` | The same tiles drawn with three.js, for everything else |
| `src/lib/symbols.js` | The symbols on those tiles |
| `src/lib/stack.js` | The glass stack: draws it, handles clicks on it and keeps the labels and tooltips on its layers |
| `src/lib/slabs.js` | The layers in the stack and the objects standing on them |
| `src/lib/fit.js` | How big the stack is and where its tooltip goes, with tests |
| `scripts/loop.js` | Makes the hero loop from the clip in `assets/higgsfield`. Run it with `npm run loop` |
| `src/lib/glass.js` | The renderer, lighting and glass both scenes use |
| `src/lib/policy.js` | The Conditional Access model behind the lab, with tests |
| `src/components/` | Page sections |
| `src/styles.css` | All styles |
| `scripts/prerender.js` | Writes the page to static HTML after the build |
| `assets/` | Microsoft icons for reference, with a preview page, and the clip and still the hero loop is made from. Not part of the site |

The loop and the scenes load after the page does. Without them, or without JavaScript, all the content is still there.
