import source from '../assets/film.mp4';
import film from '../assets/film.json';
import { settle, sideAt } from './progress';
import { followSteps } from './steps';

/** The stack as a film, with the scroll as its playhead. film.json has the frame each step sits on. */
export async function createFilm({ video, root, steps, reducedMotion }) {
  // The whole file has to be here first: seeking into a part that isn't would stall the scroll.
  const file = await fetch(source);
  if (!file.ok) throw new Error(`The film did not load: ${file.status}`);
  const url = URL.createObjectURL(await file.blob());
  await new Promise((resolve, reject) => {
    video.addEventListener('loadeddata', resolve, { once: true });
    video.addEventListener('error', () => reject(video.error), { once: true });
    video.src = url;
  }).catch((error) => { URL.revokeObjectURL(url); throw error; });

  const follow = followSteps(root, steps, reducedMotion);
  const last = film.frames.length - 1;
  let p = null;
  let want = 0;
  let shown = -1;
  let frame = 0;
  let before = 0;
  let alive = true;

  // One seek at a time. If the scroll has moved on by the time it lands, go straight to the latest.
  function seek() {
    if (!alive || video.seeking || want === shown) return;
    shown = want;
    video.currentTime = (want + 0.5) / film.fps;
  }

  function draw(time) {
    frame = 0;
    if (!alive || !follow.isVisible()) { before = 0; return; }
    const dt = before ? Math.min((time - before) / 1000, 0.1) : 1 / 60;
    const target = follow.progress();
    p = p === null || reducedMotion ? target : p + (target - p) * (1 - Math.exp(-dt * 9));
    // With reduced motion it cuts from step to step instead of moving.
    const at = reducedMotion ? Math.round(p) : settle(p, last);
    const i = Math.min(Math.floor(at), last - 1);
    want = Math.round(film.frames[i] + (film.frames[i + 1] - film.frames[i]) * (at - i));
    seek();
    follow.showText();
    // Where the window is narrower than the film, keep the side the stack is on.
    video.style.objectPosition = `${50 + sideAt(at) * 50}% 50%`;
    const moving = Math.abs(target - p) > 0.0005;
    before = moving ? time : 0;
    if (moving) invalidate();
  }
  function invalidate() { if (!frame && alive) frame = requestAnimationFrame(draw); }

  const observer = new ResizeObserver(() => { follow.measure(); invalidate(); });
  observer.observe(root);
  observer.observe(video);
  video.addEventListener('seeked', seek);
  window.addEventListener('scroll', invalidate, { passive: true });
  follow.measure();
  invalidate();

  return function dispose() {
    alive = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    video.removeEventListener('seeked', seek);
    window.removeEventListener('scroll', invalidate);
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
    follow.dispose();
  };
}
