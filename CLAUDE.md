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

## The clips

Wide windows (at least 1100px and 3:2, `useMode` in `src/lib/use-scene.js`) play clips made on Higgsfield.
Smaller ones, phones, and browsers that can't decode them get the 3D scenes, so keep both working.
`assets/higgsfield/README.md` has the steps and prompts.

Look: satin frosted glass in the page's pale blue studio, light running through fine lines in the glass from the
centre hole out to each object, magenta only at the Azure and AI layer.

- **Stack:** six clips in `assets/higgsfield/clips/`, each running from one keyframe to the next. `npm run film`
  (needs ffmpeg) joins them into `src/assets/film.mp4` and writes `film.json`, which the player needs. Run it
  after changing a clip, and commit both.
- **Playing it:** the scroll is the playhead. `reel.js` decodes frames ahead with WebCodecs, because seeking a
  `<video>` was choppy. `progress.js` sets the pace: the picture slows at each step but never stops while you
  scroll, and a spring evens out mouse-wheel clicks. Every frame in the film moves the picture equally far, so the
  pace is set there and nowhere else.
- **Hero:** an 8-second loop behind the name and portrait, sized by height so the tiles stay around the head.
- Quote the cost and get an OK before generating anything, and never send the portrait to a generator.
- The generator drifts to teal and raspberry. The keyframes are corrected to the page's colours, so start clips
  from these files, not from the originals on Higgsfield.
- Everything on a slab has to sit in the same place in every keyframe. The model slides the stack well but doesn't
  turn it, and cross-fades anything that has moved on its layer.
- Keep the page complete without the clips (no JavaScript, slow connections). With reduced motion the film cuts
  from step to step and the hero is a still. Phones keep the 3D scenes until there is a vertical set.
