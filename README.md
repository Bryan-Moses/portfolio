# bryanmoses.dev

My portfolio. React and Vite, with a film you scroll through, three.js scenes and a small Conditional Access simulator.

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
| `src/lib/film.js` | The glass stack as a film, played by scrolling. For wide windows |
| `src/lib/reel.js` | Decodes the film ahead of the scroll |
| `src/lib/stack.js` | The glass stack drawn with three.js, for everything else |
| `src/lib/progress.js` | Which step the stack is on for a given scroll position, and how it moves there, with tests |
| `scripts/film.js` | Builds the film and the hero loop from the clips in `assets/higgsfield`. Run it with `npm run film` |
| `src/lib/glass.js` | The renderer, lighting and glass both scenes use |
| `src/lib/policy.js` | The Conditional Access model behind the lab, with tests |
| `src/components/` | Page sections |
| `src/styles.css` | All styles |
| `scripts/prerender.js` | Writes the page to static HTML after the build |
| `assets/` | Microsoft icons for reference, with a preview page, and the clips and keyframes the film is made from. Not part of the site |

The clips and scenes load after the page does. Without them, or without JavaScript, all the content is still there.
