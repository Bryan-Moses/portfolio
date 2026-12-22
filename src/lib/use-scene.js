import { useEffect, useState } from 'react';

// The clips are 16:9 and need room beside the picture for the text. Narrower windows get the 3D scenes instead.
const FITS_FILM = '(min-width: 1100px) and (min-aspect-ratio: 3/2)';

/** 'film' or 'scene', whichever suits the window. Null until the page has rendered. */
export function useMode() {
  const [mode, setMode] = useState(null);

  useEffect(() => {
    const fits = window.matchMedia(FITS_FILM);
    const choose = () => setMode(fits.matches && !navigator.connection?.saveData ? 'film' : 'scene');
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
