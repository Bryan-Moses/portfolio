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
| `src/lib/scene.js` | The glass bloom and stack, drawn with three.js and driven by scroll |
| `src/lib/symbols.js` | The symbols in the hero bloom, and which layer each one belongs to |
| `src/lib/policy.js` | The Conditional Access model behind the lab, with tests |
| `src/components/` | Page sections |
| `src/styles.css` | All styles |
| `scripts/prerender.js` | Writes the page to static HTML after the build |
| `assets/` | Microsoft icons for reference, with a preview page. Not part of the site |

The scene loads after the page does. Without WebGL or JavaScript, all the content is still there.
