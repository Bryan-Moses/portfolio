import { useEffect, useRef, useState } from 'react';
import { layers, profile } from '../data';
import portrait from '../assets/bryan.webp';

export default function Stage() {
  const stage = useRef(null);
  const canvas = useRef(null);
  const name = useRef(null);
  const face = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let dispose;
    let cancelled = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The name is painted into the scene, so its font has to be loaded first.
    const font = document.fonts.load('700 100px "Mona Sans Variable"').catch(() => {});
    Promise.all([import('../lib/scene'), font])
      .then(([{ createScene }]) => {
        if (cancelled) return;
        dispose = createScene({
          canvas: canvas.current,
          stage: stage.current,
          nameEl: name.current,
          portraitEl: face.current,
          steps: [...stage.current.querySelectorAll('[data-step]')],
          reducedMotion,
        });
        setLive(true);
      })
      .catch(() => {
        // No WebGL: the page is complete without the scene.
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  const [first, last] = profile.name.split(' ');

  return (
    <div className={live ? 'stage is-live' : 'stage'} ref={stage}>
      <div className="stage-canvas" aria-hidden="true">
        <canvas ref={canvas} />
      </div>

      <header className="hero" id="top">
        <h1 className="hero-name" ref={name}>
          <span data-line>{first}</span> <span data-line>{last}</span>
        </h1>
        <img className="hero-portrait" ref={face} src={portrait} width="800" height="740" alt="Bryan Moses, smiling, in a navy blazer and white shirt" fetchPriority="high" />
        <div className="hero-text">
          <p className="hero-lead">{profile.lead}</p>
          <div className="hero-side">
            <p className="hero-now">{profile.now}</p>
            <p className="hero-actions">
              <a className="button" href={`mailto:${profile.email}`}>Email me</a>
              <a className="button button-quiet" href={profile.linkedin}>LinkedIn</a>
            </p>
          </div>
        </div>
      </header>

      <section className="estate" id="stack" aria-label="What I look after">
        {layers.map((layer) => (
          <article className="step" key={layer.id}>
            <div className="step-text" data-step>
              <h2>{layer.title}</h2>
              <p>{layer.body}</p>
              <ul className="tools">
                {layer.tools.map((tool) => <li key={tool}>{tool}</li>)}
              </ul>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
