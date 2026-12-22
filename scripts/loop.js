// Makes the hero's loop and its still picture from the clip in assets/higgsfield. Needs ffmpeg.
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';

const clip = 'assets/higgsfield/clips/hero.mp4';
const bt709 = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart'];
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', clip, ...args], { stdio: 'inherit' });

ffmpeg('-vf', 'hqdn3d=2:1.5:4:4', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', ...bt709, 'src/assets/hero.mp4');
ffmpeg('-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', 'src/assets/hero.webp');
console.log(`Hero loop ${(statSync('src/assets/hero.mp4').size / 1e6).toFixed(1)} MB`);
