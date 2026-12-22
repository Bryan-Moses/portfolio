import film from '../assets/film.json';
import { createSpring, settle, sideAt } from './progress';
import { createReel } from './reel';
import { followSteps } from './steps';

const last = film.frames.length - 1;

/** Which frame a step is on. In between steps it's in between their frames. */
function frameAt(step) {
  const i = Math.min(Math.floor(step), last - 1);
  return film.frames[i] + (film.frames[i + 1] - film.frames[i]) * (step - i);
}

function stepAt(frame) {
  const i = Math.max(0, Math.min(film.frames.findLastIndex((f) => f <= frame), last - 1));
  return i + (frame - film.frames[i]) / (film.frames[i + 1] - film.frames[i]);
}

/** The stack as a film, with the scroll as its playhead. film.json has the frame each step sits on. */
export async function createFilm({ canvas, root, steps, reducedMotion, onFail }) {
  let painted;
  let failed;
  const ready = new Promise((resolve, reject) => { painted = resolve; failed = reject; });
  let waiting = true; // for the first frame, which is drawn even while the stack is out of view
  const reel = await createReel({ onFrame: () => invalidate(), onFail: (error) => (waiting ? failed(error) : onFail()) });
  canvas.width = 1920;
  canvas.height = 1080;
  const context = canvas.getContext('2d', { alpha: false });

  const follow = followSteps(root, steps, reducedMotion);
  const spring = createSpring();
  let at = null;
  let frame = 0;
  let before = 0;
  let alive = true;
  let shown = null;

  /** Draws the frame at `at`. Slow movement mixes the two frames it's between, so it doesn't tick from one to the next. */
  function paint(fast) {
    const n = Math.floor(at);
    const mixed = !fast && at > n && reel.frame(n) && reel.frame(n + 1);
    const under = mixed ? reel.frame(n) : reel.closest(at);
    if (!under) return;
    if (under !== shown || mixed) context.drawImage(under, 0, 0, canvas.width, canvas.height);
    if (mixed) {
      context.globalAlpha = at - n;
      context.drawImage(mixed, 0, 0, canvas.width, canvas.height);
      context.globalAlpha = 1;
    }
    shown = mixed ? null : under;
    waiting = false;
    painted();
  }

  function draw(time) {
    frame = 0;
    if (!alive) return;
    if (!waiting && !follow.isVisible()) { before = 0; return; }
    const seconds = before ? Math.min((time - before) / 1000, 0.1) : 1 / 60;
    const p = follow.progress();
    // With reduced motion it cuts from step to step instead of moving. It always comes to rest on a whole frame.
    const goal = Math.round(frameAt(reducedMotion ? Math.round(p) : settle(p, last)));
    const from = at ?? goal;
    at = at === null || reducedMotion ? goal : spring.step(at, goal, seconds);
    if (Math.abs(goal - at) < 0.02) at = goal;
    reel.want(at, goal >= at);
    paint(Math.abs(at - from) > 1.5);
    follow.showText();
    // Where the window is narrower than the film, keep the side the stack is on.
    canvas.style.objectPosition = `${50 + sideAt(stepAt(at)) * 50}% 50%`;
    before = at === goal ? 0 : time;
    if (at !== goal) invalidate();
  }
  function invalidate() { if (!frame && alive) frame = requestAnimationFrame(draw); }

  const observer = new ResizeObserver(() => { follow.measure(); invalidate(); });
  observer.observe(root);
  observer.observe(canvas);
  window.addEventListener('scroll', invalidate, { passive: true });
  follow.measure();
  invalidate();

  function dispose() {
    alive = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('scroll', invalidate);
    reel.dispose();
    follow.dispose();
  }
  await ready.catch((error) => { dispose(); throw error; });
  return dispose;
}
