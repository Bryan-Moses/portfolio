# bryanmoses.dev

React and Vite portfolio. README.md has the commands and a map of the files.

## Checks

- `npm test` and `npm run build` before committing.
- Look at UI changes in a browser at desktop and phone widths. The 3D scene needs WebGL; in headless
  Chromium launch with `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist` and wait a few
  seconds after scrolling, because software rendering lags.

## Publishing

- Merging to `main` does not publish. `npm run deploy` builds the current checkout and replaces the
  live site, so deploy only when asked, and from a checkout that has everything already live.
- After a deploy, GitHub Pages takes about a minute to serve the new build.

## Design rules

- Colors are tokens at the top of `src/styles.css`, based on Microsoft's Fluent brand ramp. The 3D
  scenes have their own copies in `src/lib/glass.js`, `stack.js`, `slabs.js` and `symbols.js`; change both.
- Cyan (`--signal`) goes on dark backgrounds only. On light ones use `--blue`.
- The magenta to coral pair (`--ai-from`, `--ai-to`) is only for AI content.
- Headlines are Mona Sans, body is Instrument Sans. A font change also touches the preloads in
  `scripts/prerender.js`.
- The hero and the stack are separate scenes. The hero stays put while the stack slides over it as a
  sheet, so nothing passes from one to the other. Nothing 3D goes in front of the name or portrait.
- Don't self-host Segoe or use Microsoft product icons as decoration; their licences don't allow it.
  The certification badges are fine. The hero bloom uses symbols drawn for this site
  (`src/lib/symbols.js`); the Microsoft icons in `assets/` stay out of `public/` and the page.
- If the palette changes, regenerate `favicon.*`, `logo*.png` and `og.jpg` in `public/`.
- If the hero changes, retake `og.jpg`: the hero at 1200 by 630, without the dock and buttons.
- `public/bryan-moses-resume.pdf` repeats the jobs, skills and certifications in `src/data.js`. Keep them in step.

## The stack

One screen, drawn live with three.js. You click a layer or its label and a tooltip opens beside it. It is
not a clip and doesn't follow the scroll: a Higgsfield film scrubbed by scrolling was tried and dropped, so
don't use Higgsfield here. That film and its clips are in the history at `c62e055`.

- The labels and tooltips are HTML, so they work with a keyboard and a screen reader. `stack.js` only moves
  them, to keep them on the layers. Every layer has to open from its label as well as from the glass.
- `layers` in `src/data.js` runs from the top of the stack down, then automation, which is the thread. A new
  layer also needs a slab in `src/lib/slabs.js`.
- Beside the stack on wide windows, the tooltip goes under it on narrow ones. The cutoff is a media query that
  is in both `styles.css` and `stack.js`.
- Without JavaScript or WebGL the same text is a plain list with everything showing.
- With reduced motion only one frame is drawn after a change, so check that too.

## The hero

Bryan likes the glass icons around the portrait as they are, so leave them alone unless asked. They are drawn
with three.js (`src/lib/bloom.js`, `symbols.js`) at every size. A Higgsfield clip of them was tried and turned
down. What it was made from is in `assets/higgsfield`, and the code that played it is in the history at `9342f64`.
Quote the cost and get an OK before generating anything, and never send the portrait to a generator.
