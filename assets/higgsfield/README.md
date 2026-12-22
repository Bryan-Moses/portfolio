# Making the clips

`CLAUDE.md` has the plan and the rules. This is how the finished clip was made, and prompts for the rest.

| Clip | From, to | Status |
| --- | --- | --- |
| `0-1` | closed, Endpoints | to do |
| `1-2` | Endpoints, Identity | done |
| `2-3` | Identity, Microsoft 365 | to do |
| `3-4` | Microsoft 365, Security | to do |
| `4-5` | Security, Automation | to do |
| `5-6` | Automation, Azure and AI | to do |
| hero | loop on `hero.jpg` | to do |

## Steps

1. Crop both keyframes to 16:9 and resize them to 1920 by 1080. They are 2720 by 1536, slightly too tall.
2. Upload them, then generate with `magi_2`: 1080p, 4 seconds, 16:9, `generate_audio` false,
   `enhance_prompt` false, seed 7, the keyframes as `start_image` and `end_image`.
3. `python3 even.py raw.mp4 frames/`, then look through the frames for anything fading or changing shape.
4. Encode at 30 frames a second into `clips/<from>-<to>.mp4`, tagged as BT.709:

   ```bash
   ffmpeg -framerate 30 -i frames/%04d.png -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 15 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart clips/1-2.mp4
   ```

5. `npm run film`.

New stills go through `match.py` before they become keyframes.

## Prompts

The one used for `1-2`:

> One continuous, smooth move in a pale blue studio, no cuts. The floating stack of frosted glass slabs glides from the right side of the frame across to the left side, keeping the same orientation the whole way: it does not rotate. At the same time the whole stack sinks downward together, so the cobalt-blue slab with the white peg figures settles where the cyan slab was, and the pale periwinkle slab with white square tiles comes into view above it from beyond the top of the frame. All slabs stay level, rigid and evenly spaced and move as one solid object. The glossy blue sphere rises straight up along the vertical beam of light from the hole in the cyan slab to the hole in the cobalt-blue slab. As it leaves, the glowing lines in the cyan slab soften; as it arrives, glowing lines spread outward through the cobalt-blue slab to each figure. The two laptops, the tablet, the two phones, the nine figures and the tiles are fixed to their slabs and keep their exact position on the slab, shape and number throughout. Steady speed, gentle ease in and out. The background stays an even, plain pale blue gradient. No new objects, no fading, no morphing, no camera shake, no text.

For the others, keep the first sentence and everything from "All slabs stay level" to its full stop, plus
the last four sentences, and change the middle. These are drafts and haven't been tried:

- **`0-1`:** The closed stack stays on the right and comes apart: the slabs spread evenly upward from the
  bottom one while the camera moves in, until the upper three have left the top of the frame. The sphere
  drops straight down through the holes to the cyan slab at the bottom, and glowing lines spread out from it.
- **`2-3`:** The stack glides from left to right and sinks, and the sky-cyan slab with white rings comes
  into view at the top. The sphere rises from the cobalt slab to the periwinkle one with the tiles.
- **`3-4`:** The stack glides from right to left and sinks, and the near-white slab with the city of white
  blocks comes into view at the top. The sphere rises to the sky-cyan slab. Its white rings turn slowly
  around the centre like a radar sweep. They sit at a different angle in the two keyframes, so this is the
  clip most likely to need a second try.
- **`4-5`:** The stack glides from left to right while the slabs draw closer together and the camera backs
  away, until all five are in view. The sphere dissolves into the beam, which grows until it runs through
  every slab, and lines light up in all of them.
- **`5-6`:** The stack glides from right to left and sinks while the slabs spread apart and the camera
  moves in. The beam gathers into a glowing magenta sphere in the top slab, and magenta lines spread out
  from it to each white block. The other slabs go calm.
- **hero:** The glass tiles float gently in place, each rising and sinking a little at its own pace, while
  light moves slowly through them. They keep their position, symbol, colour and number. It ends exactly as
  it began.
