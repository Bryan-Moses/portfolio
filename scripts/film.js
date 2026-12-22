// Joins the clips in assets/higgsfield/clips into the film the stack plays, and notes the frame
// each step sits on. A clip that isn't there yet becomes a cross-fade between its two keyframes.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';

const FPS = 30;
const STAND_IN = 4; // seconds
const source = 'assets/higgsfield';
const keys = readdirSync(`${source}/keyframes`).filter((f) => /^\d/.test(f)).sort().map((f) => `${source}/keyframes/${f}`);

const inputs = [];
const filters = [];
const frames = [0];
let input = 0;
const tidy = `scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos:out_color_matrix=bt709:out_range=tv,crop=1920:1080,format=yuv420p,setsar=1`;
for (let i = 0; i < keys.length - 1; i++) {
  const clip = `${source}/clips/${i}-${i + 1}.mp4`;
  if (existsSync(clip)) {
    frames.push(frames[i] + Number(execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', clip], { encoding: 'utf8' })));
    inputs.push('-i', clip);
    filters.push(`[${input}:v]${tidy},fps=${FPS},setpts=PTS-STARTPTS[s${i}]`);
    input += 1;
  } else {
    console.log(`No ${clip}, using a cross-fade`);
    frames.push(frames[i] + STAND_IN * FPS);
    for (const key of [keys[i], keys[i + 1]]) inputs.push('-framerate', String(FPS), '-i', key);
    const hold = `${tidy},loop=loop=${STAND_IN * FPS}:size=1,setpts=N/${FPS}/TB`;
    filters.push(`[${input}:v]${hold}[a${i}];[${input + 1}:v]${hold}[b${i}];[a${i}][b${i}]xfade=transition=fade:duration=${STAND_IN / 2}:offset=${STAND_IN / 4},trim=end_frame=${STAND_IN * FPS},setpts=PTS-STARTPTS[s${i}]`);
    input += 2;
  }
}
frames[keys.length - 1] -= 1; // the last step sits on the last frame

const joined = keys.slice(1).map((_, i) => `[s${i}]`).join('');
// Short gaps between keyframes keep every seek quick, in both directions. H.264 is about twice the size of AV1
// but seeks more than twice as fast, and it's the seeking that makes the scroll feel smooth.
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error', ...inputs,
  '-filter_complex', `${filters.join(';')};${joined}concat=n=${keys.length - 1}:v=1,hqdn3d=2:1.5:4:4`,
  '-c:v', 'libx264', '-preset', 'medium', '-tune', 'fastdecode', '-crf', '26', '-g', '6', '-bf', '0',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart',
  'src/assets/film.mp4',
], { stdio: 'inherit' });
writeFileSync('src/assets/film.json', `${JSON.stringify({ fps: FPS, frames })}\n`);
console.log('Steps sit on frames', frames.join(', '));
