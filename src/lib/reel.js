import source from '../assets/film.mp4';
import film from '../assets/film.json';

const FAILURES = 3; // in a row, before giving up

/**
 * The film, decoded around the playhead so that a frame is ready before it's wanted. Seeking a <video>
 * can't keep up with a scroll: each seek takes longer than the screen takes to refresh.
 *
 * `onFrame` is called as frames become ready, and `onFail` if decoding stops working for good.
 */
export async function createReel({ onFrame, onFail }) {
  const config = {
    codec: film.codec,
    codedWidth: 1920,
    codedHeight: 1080,
    description: Uint8Array.from(atob(film.description), (c) => c.charCodeAt(0)),
  };
  if (!('VideoDecoder' in window) || !(await VideoDecoder.isConfigSupported(config)).supported) throw new Error('This browser can’t decode the film');
  const file = await fetch(source, { priority: 'low' }); // after the hero
  if (!file.ok) throw new Error(`The film did not load: ${file.status}`);
  const bytes = new Uint8Array(await file.arrayBuffer());

  const starts = [film.start];
  for (const size of film.sizes) starts.push(starts.at(-1) + size);
  const count = film.sizes.length;
  const lastGroup = Math.floor((count - 1) / film.group);

  const frames = new Map(); // frame number to picture
  const loaded = new Set(); // groups
  let wanted = [];
  let decoder = null;
  let copies = [];
  let running = false;
  let failures = 0;
  let gaveUp = false;
  let alive = true;

  const groupOf = (n) => Math.floor(n / film.group);

  function keep(n, picture) {
    if (!alive || !wanted.includes(groupOf(n))) { picture.close(); return; }
    frames.get(n)?.close();
    frames.set(n, picture);
    onFrame();
  }

  function open() {
    const opened = new VideoDecoder({
      output(picture) {
        // A graphics card has few pictures to decode into and stalls while they're held, so those are copied. I420
        // means it was decoded in ordinary memory, where there is room to keep it and copying is slow.
        if (picture.format === 'I420') keep(picture.timestamp, picture);
        else copies.push(createImageBitmap(picture).then((copy) => keep(picture.timestamp, copy)).finally(() => picture.close()));
      },
      error() { if (decoder === opened) decoder = null; }, // flush() rejects too, and that's handled below
    });
    opened.configure(config);
    return opened;
  }

  async function run() {
    if (running) return;
    running = true;
    while (alive && !gaveUp) {
      const group = wanted.find((g) => !loaded.has(g));
      if (group === undefined) break;
      try {
        // Browsers close decoders that have been idle in the background, so it may have to be opened again.
        if (decoder?.state !== 'configured') decoder = open();
        copies = [];
        const first = group * film.group;
        for (let n = first; n < Math.min(first + film.group, count); n++) {
          decoder.decode(new EncodedVideoChunk({ type: n === first ? 'key' : 'delta', timestamp: n, data: bytes.subarray(starts[n], starts[n + 1]) }));
        }
        await decoder.flush();
        await Promise.all(copies);
        if (wanted.includes(group)) loaded.add(group);
        failures = 0;
      } catch (error) {
        if (!alive) break;
        decoder = null;
        failures += 1;
        if (failures === FAILURES) { gaveUp = true; onFail(error); }
      }
    }
    running = false;
  }

  return {
    /** Get ready to draw around frame `at`, heading `forward` or back. Lets go of everything else. */
    want(at, forward) {
      const here = groupOf(Math.floor(at));
      const way = forward ? 1 : -1;
      const next = [here, here + way, here + way * 2, here - way].filter((g) => g >= 0 && g <= lastGroup);
      if (next.join() === wanted.join()) return;
      wanted = next;
      for (const g of loaded) if (!wanted.includes(g)) loaded.delete(g);
      for (const [n, picture] of frames) if (!wanted.includes(groupOf(n))) { picture.close(); frames.delete(n); }
      run();
    },
    frame: (n) => frames.get(n),
    /** The ready frame closest to `at`, for when the scroll has outrun the decoder. */
    closest(at) {
      let best;
      for (const n of frames.keys()) if (best === undefined || Math.abs(n - at) < Math.abs(best - at)) best = n;
      return frames.get(best);
    },
    dispose() {
      alive = false;
      if (decoder && decoder.state !== 'closed') decoder.close();
      for (const picture of frames.values()) picture.close();
      frames.clear();
    },
  };
}
