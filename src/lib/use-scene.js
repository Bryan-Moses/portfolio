import { useEffect, useState } from 'react';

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
