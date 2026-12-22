import { useRef } from 'react';
import { layers } from '../data';
import { useMode, useScene } from '../lib/use-scene';

export default function Stack() {
  const estate = useRef(null);
  const picture = useRef(null);
  const [mode, setMode] = useMode();

  const live = useScene(async (reducedMotion) => {
    const root = estate.current;
    const shared = { root, steps: [...root.querySelectorAll('.step')], reducedMotion };
    const element = picture.current;
    if (mode === 'film') {
      try {
        const { createFilm } = await import('../lib/film');
        return await createFilm({ canvas: element, onFail: () => setMode('scene'), ...shared });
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
        {/* A new canvas for each, because one that has drawn in 2D can't switch to 3D. */}
        <canvas key={mode === 'film' ? 'film' : 'scene'} ref={picture} />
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
