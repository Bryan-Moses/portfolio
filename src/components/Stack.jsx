import { useEffect, useRef, useState } from 'react';
import { layers } from '../data';
import { useScene } from '../lib/use-scene';

// The film is 16:9 with room for the text beside the stack. Narrower windows get the 3D stack instead.
const FITS_FILM = '(min-width: 1100px) and (min-aspect-ratio: 3/2)';

export default function Stack() {
  const estate = useRef(null);
  const picture = useRef(null);
  const [mode, setMode] = useState(null);

  useEffect(() => {
    const fits = window.matchMedia(FITS_FILM);
    const choose = () => setMode(fits.matches && !navigator.connection?.saveData ? 'film' : 'scene');
    choose();
    fits.addEventListener('change', choose);
    return () => fits.removeEventListener('change', choose);
  }, []);

  const live = useScene(async (reducedMotion) => {
    const root = estate.current;
    const shared = { root, steps: [...root.querySelectorAll('.step')], reducedMotion };
    const element = picture.current;
    if (mode === 'film') {
      try {
        const { createFilm } = await import('../lib/film');
        return await createFilm({ video: element, ...shared });
      } catch (error) {
        setMode('scene');
        throw error;
      }
    }
    const { createStack } = await import('../lib/stack');
    return createStack({ canvas: element, ...shared });
  }, mode);

  return (
    <section className={live ? 'estate is-live' : 'estate'} id="stack" aria-label="What I look after" ref={estate}>
      <div className="estate-canvas" aria-hidden="true">
        {mode === 'film'
          ? <video key="film" ref={picture} muted playsInline preload="auto" disablePictureInPicture tabIndex={-1} />
          : <canvas key="scene" ref={picture} />}
      </div>
      {layers.map((layer) => (
        <article className="step" key={layer.id}>
          <div className="step-text">
            <h2>{layer.title}</h2>
            <p>{layer.body}</p>
            <ul className="tools">
              {layer.tools.map((tool) => <li key={tool}>{tool}</li>)}
            </ul>
          </div>
        </article>
      ))}
    </section>
  );
}
