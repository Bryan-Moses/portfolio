# Making the clips

`CLAUDE.md` has the rules. This is how the film and the hero loop were made, for when one needs redoing.

| Clip | From, to |
| --- | --- |
| `0-1` | closed, Endpoints |
| `1-2` | Endpoints, Identity |
| `2-3` | Identity, Microsoft 365 |
| `3-4` | Microsoft 365, Security |
| `4-5` | Security, Automation |
| `5-6` | Automation, Azure and AI |
| `hero` | loop on `hero.jpg` |

## Steps

1. Crop the keyframes to 16:9 and resize them to 1920 by 1080. They are 2720 by 1536, slightly too tall.
2. Upload them, then generate with `magi_2`: 1080p, 4 seconds, 16:9, `generate_audio` false,
   `enhance_prompt` false, seed 7, the keyframes as `start_image` and `end_image`. The hero is 8 seconds,
   seed 11, with `hero.jpg` as both.
3. Look through the raw frames for anything fading or changing shape. Only the sphere, the beam and the light
   lines should do anything that sliding the picture doesn't explain.
4. Even it out. This also puts the colour right and locks each end to its keyframe:

   ```bash
   python3 even.py raw.mp4 keyframes/2-identity.jpg keyframes/3-microsoft-365.jpg frames/
   ```

   For the hero:

   ```bash
   python3 float.py raw.mp4 keyframes/hero.jpg frames/
   ```

5. Encode into `clips/`, at 60 frames a second for the stack and 30 for the hero:

   ```bash
   ffmpeg -framerate 60 -i frames/%04d.png -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 17 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart clips/2-3.mp4
   ```

6. `npm run film`.

New stills go through `match.py` before they become keyframes. Everything on a slab has to sit in the same place
in every keyframe. The rings on the Security slab were turned in one of them, and two balls were extra in
another, so both were corrected before the clips were made.

## Prompts

Each stack prompt is an opening, its own middle, and an ending.

Opening:

> One continuous, smooth move in a pale blue studio, no cuts.

Ending, after naming the objects on the slabs in view:

> [The objects] are fixed to their slabs and keep their exact position on the slab, shape and number throughout.
> Steady speed, gentle ease in and out. The background stays an even, plain pale blue gradient. No new objects, no
> fading, no morphing, no camera shake, no text.

Middles:

- **`0-1`:** The closed stack of five floating frosted glass slabs stays on the right side of the frame and opens
  up, keeping the same orientation the whole way: it does not rotate. The slabs spread evenly apart along one
  vertical axis, each one rising away from the cyan slab at the bottom, while the camera moves in a little closer,
  until the near-white slab, the sky-cyan slab and the periwinkle slab have risen out through the top of the frame
  and only the cobalt-blue slab with the nine white peg figures and the cyan slab with the laptops are left in
  view. The glossy blue sphere drops straight down through the holes in the slabs, along a vertical beam of light,
  to the hole in the cyan slab at the bottom. As it arrives, glowing lines spread outward through the cyan slab to
  each device. All slabs stay level and rigid.
- **`1-2`:** The floating stack of frosted glass slabs glides from the right side of the frame across to the left
  side, keeping the same orientation the whole way: it does not rotate. At the same time the whole stack sinks
  downward together, so the cobalt-blue slab with the white peg figures settles where the cyan slab was, and the
  pale periwinkle slab with white square tiles comes into view above it from beyond the top of the frame. All
  slabs stay level, rigid and evenly spaced and move as one solid object. The glossy blue sphere rises straight up
  along the vertical beam of light from the hole in the cyan slab to the hole in the cobalt-blue slab. As it
  leaves, the glowing lines in the cyan slab soften; as it arrives, glowing lines spread outward through the
  cobalt-blue slab to each figure.
- **`2-3`:** as `1-2`, from left to right. The periwinkle slab settles where the cobalt-blue one was, the sky-cyan
  slab with the white rings comes into view, and the sphere rises from the cobalt-blue slab to the periwinkle one.
- **`3-4`:** as `1-2`. The sky-cyan slab settles where the periwinkle one was, the near-white slab with the city of
  white blocks comes into view, and the sphere rises from the periwinkle slab to the sky-cyan one. The ending adds
  "the rings do not turn".
- **`4-5`:** The floating stack of frosted glass slabs glides from the left side of the frame across to the right
  side, keeping the same orientation the whole way: it does not rotate. At the same time the camera backs away and
  the slabs draw evenly closer together along one vertical axis, so the cobalt-blue slab with the figures and the
  cyan slab with the laptops and phones rise into view from below the bottom of the frame, until all five slabs are
  in view. The glossy blue sphere melts into the vertical beam of light, which grows until it runs through the
  holes of all five slabs, and glowing lines light up in every slab. All slabs stay level and rigid.
- **`5-6`:** The floating stack of frosted glass slabs glides from the right side of the frame across to the left
  side, keeping the same orientation the whole way: it does not rotate. At the same time the camera moves in and
  the slabs spread evenly apart along one vertical axis while the whole stack sinks, so the lower slabs leave
  through the bottom of the frame and the near-white slab with the city of white blocks and the sky-cyan slab with
  the white rings fill the view. The vertical beam of light gathers into one glowing magenta sphere floating above
  the hole in the near-white slab, and thin magenta lines spread outward from it through the near-white slab to
  each white block. The glowing lines in the other slabs go calm. All slabs stay level and rigid.

The hero. Asking for moving light or glints gave lens flares and washed-out tiles, so this rules them out:

> A calm, seamless loop in a pale blue studio, locked-off camera, no cuts. The frosted glass tiles float gently in
> place like objects resting on still water: each tile slowly rises and sinks by about a tenth of its own height and
> tilts very slightly, neighbours out of step with each other, slow enough to feel weightless. The lighting is soft,
> even and constant from the first frame to the last. Every tile keeps its position in the arch, its symbol, its
> exact colour, its brightness, its size and its shape, and the number of tiles never changes. The deep blue tiles
> stay deep blue and clear. The symbols stay flat, sharp and unchanged on the face of each tile. The thin, faint cyan
> lines between the tiles stay thin and faint. The empty space in the middle and below the arch stays empty, and the
> soft white glow there stays even. The motion slows to rest and ends exactly as it began. The background stays an
> even, plain pale blue gradient. No lens flare, no starburst, no sparkles, no flashes, no light sweeps, no fog, no
> new objects, no fading, no morphing, no camera move, no text.
