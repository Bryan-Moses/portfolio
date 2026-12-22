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
  scenes have their own copies in `src/lib/glass.js`, `stack.js` and `symbols.js`; change both.
- Cyan (`--signal`) goes on dark backgrounds only. On light ones use `--blue`.
- The magenta to coral pair (`--ai-from`, `--ai-to`) is only for AI content.
- Headlines are Mona Sans, body is Instrument Sans. A font change also touches the preloads in
  `scripts/prerender.js`.
- The hero and the stack are separate scenes. The hero stays put while the stack slides over it as a
  sheet, so nothing passes from one to the other. Nothing 3D goes in front of the name or portrait.
- Stack text alternates left and right, with the stack on the other side.
- Don't self-host Segoe or use Microsoft product icons as decoration; their licences don't allow it.
  The certification badges are fine. The hero bloom uses symbols drawn for this site
  (`src/lib/symbols.js`); the Microsoft icons in `assets/` stay out of `public/` and the page.
- If the palette changes, regenerate `favicon.*`, `logo*.png` and `og.jpg` in `public/`.

## Planned: replace the 3D scroll scene

The plan is a Higgsfield clip scrubbed by scroll: frosted glass layers in a pale blue studio, one
continuous camera move as they separate, light running through them, magenta at the AI layer.

- Agree on still images first, then make the clip. Quote the cost and get an OK before generating.
- Keep the portrait as a separate image on top; never send it to a generator.
- Keep the six steps in `src/data.js` lined up with the clip (`src/lib/progress.js` has the timing),
  and keep the page complete without it (reduced motion, no JavaScript, slow connections). Phones
  probably need a vertical version.
