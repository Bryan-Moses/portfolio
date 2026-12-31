# The hero loop

The site doesn't use this. It was a clip of the hero's glass tiles, turned down for the ones drawn with three.js.
This is how `clips/hero.mp4` was made. The clips for the
scroll film that came before the clickable stack are in the history at `c62e055`, with their prompts.

## Steps

1. Crop `keyframes/hero.jpg` to 16:9 and resize it to 1920 by 1080. It is 2720 by 1536, slightly too tall. A new
   still goes through `match.py` first, which corrects its colours.
2. Upload it, then generate with `magi_2`: 1080p, 8 seconds, 16:9, `generate_audio` false, `enhance_prompt` false,
   seed 11, with the still as both `start_image` and `end_image`.
3. Look through the raw frames for anything fading or changing shape.
4. Line it up with the still and give each tile its own rise and fall:

   ```bash
   python3 float.py raw.mp4 keyframes/hero.jpg frames/
   ```

5. Encode it at 30 frames a second:

   ```bash
   ffmpeg -framerate 30 -i frames/%04d.png -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 17 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart clips/hero.mp4
   ```

## Prompt

Asking for moving light or glints gave lens flares and washed-out tiles, so this rules them out:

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
