// Joins the clips in assets/higgsfield/clips into the film the stack plays, and makes the hero's loop.
// Each clip starts on the keyframe the one before it ended on, so that frame is only kept once.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const FPS = 60;
const GROUP = 8; // frames from one that stands alone to the next. The player decodes a group at a time.
const clips = 'assets/higgsfield/clips';
const bt709 = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart'];
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
const packets = (file) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pos,size,flags', '-of', 'csv=p=0', file], { encoding: 'utf8' })
  .trim().split('\n').map((line) => { const [size, pos, flags] = line.split(','); return { size: +size, pos: +pos, key: flags.startsWith('K') }; });

const steps = readdirSync(clips).filter((f) => /^\d-\d\.mp4$/.test(f)).sort();
steps.forEach((f, i) => { if (f !== `${i}-${i + 1}.mp4`) throw new Error(`Expected ${i}-${i + 1}.mp4 but found ${f}`); });
const frames = [0];
for (const f of steps) frames.push(frames.at(-1) + packets(`${clips}/${f}`).length - 1);

const tidy = steps.map((_, i) => `[${i}:v]${i ? 'trim=start_frame=1,' : ''}setpts=N/${FPS}/TB,setsar=1[s${i}]`);
const film = 'src/assets/film.mp4';
ffmpeg(
  ...steps.flatMap((f) => ['-i', `${clips}/${f}`]),
  '-filter_complex', `${tidy.join(';')};${steps.map((_, i) => `[s${i}]`).join('')}concat=n=${steps.length}:v=1,fps=${FPS},hqdn3d=2:1.5:4:4`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-g', String(GROUP), '-keyint_min', String(GROUP), '-sc_threshold', '0', '-bf', '0', ...bt709, film,
);

// What the player needs to decode it without reading the file's own index: where the frames are and how they are coded.
const list = packets(film);
if (list.length !== frames.at(-1) + 1) throw new Error(`Expected ${frames.at(-1) + 1} frames but the film has ${list.length}`);
list.forEach((p, i) => {
  if (p.key !== (i % GROUP === 0)) throw new Error(`Frame ${i} is in the wrong kind of group`);
  if (i && p.pos !== list[i - 1].pos + list[i - 1].size) throw new Error(`There is a gap in the file before frame ${i}`);
});
const file = readFileSync(film);
const box = file.indexOf('avcC');
const description = file.subarray(box + 4, box - 4 + file.readUInt32BE(box - 4));
const codec = `avc1.${description.subarray(1, 4).toString('hex')}`;
writeFileSync('src/assets/film.json', `${JSON.stringify({ frames, group: GROUP, codec, description: description.toString('base64'), start: list[0].pos, sizes: list.map((p) => p.size) })}\n`);

ffmpeg('-i', `${clips}/hero.mp4`, '-vf', 'hqdn3d=2:1.5:4:4', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', ...bt709, 'src/assets/hero.mp4');
ffmpeg('-i', `${clips}/hero.mp4`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', 'src/assets/hero.webp');
const size = (f) => `${(readFileSync(f).length / 1e6).toFixed(1)} MB`;
console.log(`Film ${size(film)}, steps on frames ${frames.join(', ')}. Hero ${size('src/assets/hero.mp4')}`);
