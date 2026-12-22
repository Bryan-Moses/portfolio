# bryanmoses.dev

My portfolio. React and Vite, with a three.js scene and a small Conditional Access simulator.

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
| `src/lib/bloom.js` | The hero's floating glass tiles, drawn with three.js |
| `src/lib/symbols.js` | The symbols on those tiles |
| `src/lib/film.js` | The glass stack as a film, played by scrolling. For wide windows |
| `src/lib/stack.js` | The glass stack drawn with three.js, for everything else |
| `src/lib/progress.js` | Which step the stack is on for a given scroll position, with tests |
| `scripts/film.js` | Builds the film from the clips in `assets/higgsfield`. Run it with `npm run film` |
| `src/lib/glass.js` | The renderer, lighting and glass both scenes use |
| `src/lib/policy.js` | The Conditional Access model behind the lab, with tests |
| `src/components/` | Page sections |
| `src/styles.css` | All styles |
| `scripts/prerender.js` | Writes the page to static HTML after the build |
| `assets/` | Microsoft icons for reference, with a preview page, and the keyframes for the planned clips. Not part of the site |

The scenes load after the page does. Without WebGL or JavaScript, all the content is still there.
