import { useEffect, useState } from 'react';

// The hero's clip is 16:9. Narrower windows get the tiles as a 3D scene instead.
const FITS_CLIP = '(min-width: 1100px) and (min-aspect-ratio: 3/2)';

/** 'clip' or 'scene', whichever suits the window. Null until the page has rendered. */
export function useMode() {
  const [mode, setMode] = useState(null);

  useEffect(() => {
    const fits = window.matchMedia(FITS_CLIP);
    const choose = () => setMode(fits.matches && !navigator.connection?.saveData ? 'clip' : 'scene');
    choose();
    fits.addEventListener('change', choose);
    return () => fits.removeEventListener('change', choose);
  }, []);

  return [mode, setMode];
}

/**
 * Loads and starts a scene after the page has rendered. Returns true once it is drawing. If it can't
 * start, that stays false, and the page is complete without the scene.
 *
 * It starts over when `mode` changes, and waits while `mode` is null.
 */
export function useScene(start, mode) {
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (mode === null) return undefined;
    let dispose;
    let cancelled = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    start(reducedMotion)
      .then((stop) => {
        dispose = stop;
        if (cancelled) dispose?.();
        else setLive(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      dispose?.();
      setLive(false);
    };
  }, [mode]);

  return live;
}
