import { useEffect, useState } from 'react';

/**
 * Loads and starts a 3D scene after the page has rendered. Returns true once it is drawing.
 * Without WebGL it stays false, and the page is complete without the scene.
 */
export function useScene(start) {
  const [live, setLive] = useState(false);

  useEffect(() => {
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
    };
  }, []);

  return live;
}
