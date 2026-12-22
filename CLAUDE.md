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
- The film in the repo is a low-quality stand-in for now, so run `npm run film` before deploying. The live
  site has the full-quality one.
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

## Planned: Higgsfield clips in place of the 3D scenes

`assets/higgsfield/README.md` has the status of each clip, the steps and the prompts.

Agreed look: satin frosted glass in the page's pale blue studio, light running through fine lines in
the glass from the centre hole out to each object, magenta only at the Azure and AI layer.

- **Stack:** six 4-second clips, scrubbed by scroll, each running from one keyframe to the next. The
  keyframes are in `assets/higgsfield/keyframes/`: the closed stack, then one per step in
  `src/data.js`. `src/lib/progress.js` has the timing; a whole number is a keyframe.
- **Hero:** one 8-second loop that starts and ends on `hero.jpg`, behind the name and portrait.
- **Model:** MAGI-2 at 1080p (`magi_2`, `start_image` and `end_image`), 2.5 credits a second, 4 seconds
  at least. Higgsfield quotes a price even for models the plan won't run, so check
  `show_usage_limits` before choosing a different one.
- The generator drifts to teal and raspberry. The keyframes are corrected to the page's cyan, magenta
  and background gradient, so start clips from these files, not from the originals on Higgsfield.
- Every keyframe has to face the same way. The model slides the stack well but doesn't turn it, and
  cross-fades anything that has moved on its layer.
- Raw clips skip and repeat frames. Run them through `assets/higgsfield/even.py` first. Finished ones
  are in `assets/higgsfield/clips/`, named after the keyframes they join, at 30 frames a second.
- After adding a clip, `npm run film` (needs ffmpeg) joins them into `src/assets/film.mp4`, about 1.6 MB
  a clip. Missing clips become cross-fades. The film in the repo is a low-quality stand-in until all
  six are there. It is H.264 because that seeks more than twice as fast as AV1.
- `src/lib/film.js` plays it by scroll in windows of at least 1100px and 3:2. Smaller ones, and any
  where the film won't load, get the 3D stack.
- Quote the cost and get an OK before generating anything.
- Keep the portrait as a separate image on top; never send it to a generator.
- Keep the page complete without the clips (no JavaScript, slow connections). With reduced motion the
  film cuts from step to step. Phones keep the 3D stack until there is a vertical set.
