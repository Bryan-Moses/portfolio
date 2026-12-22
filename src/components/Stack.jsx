import { useRef } from 'react';
import { layers } from '../data';
import { useScene } from '../lib/use-scene';

export default function Stack() {
  const estate = useRef(null);
  const canvas = useRef(null);

  const live = useScene(async (reducedMotion) => {
    const { createStack } = await import('../lib/stack');
    return createStack({
      canvas: canvas.current, root: estate.current, steps: [...estate.current.querySelectorAll('.step')], reducedMotion,
    });
  });

  return (
    <section className={live ? 'estate is-live' : 'estate'} id="stack" aria-label="What I look after" ref={estate}>
      <div className="estate-canvas" aria-hidden="true">
        <canvas ref={canvas} />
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
