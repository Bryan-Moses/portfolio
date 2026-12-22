import clip from '../assets/hero.mp4';
import still from '../assets/hero.webp';

/** The hero's glass tiles, as a short loop. With reduced motion it's a still picture. */
export async function createLoop({ video, root, reducedMotion }) {
  const picture = new Image();
  picture.src = still;
  await picture.decode();
  video.poster = still;
  if (reducedMotion) return () => video.removeAttribute('poster');

  video.src = clip;
  // The stack slides over the hero, so the hero counts as in view even once it's covered.
  const top = root.parentElement.offsetTop;
  function update() {
    if (window.scrollY < top + root.offsetHeight) video.play().catch(() => {}); // the still picture is there if it can't
    else video.pause();
  }
  window.addEventListener('scroll', update, { passive: true });
  update();

  return function dispose() {
    window.removeEventListener('scroll', update);
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
  };
}
