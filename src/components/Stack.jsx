import { useEffect, useRef, useState } from 'react';
import { layers } from '../data';
import { useScene } from '../lib/use-scene';

/**
 * The glass stack. Clicking a layer, or its label, opens a tooltip about it. Before JavaScript runs, and
 * where 3D isn't available, the same text is a plain list with everything showing.
 */
export default function Stack() {
  const estate = useRef(null);
  const canvas = useRef(null);
  const intro = useRef(null);
  const list = useRef(null);
  const scene = useRef(null);
  const [interactive, setInteractive] = useState(false);
  const [open, setOpen] = useState(null);

  useEffect(() => setInteractive(true), []);

  const live = useScene(async (reducedMotion) => {
    try {
      const { createStack } = await import('../lib/stack');
      scene.current = createStack({
        canvas: canvas.current,
        root: estate.current,
        intro: intro.current,
        list: list.current,
        reducedMotion,
        onPick: (id) => setOpen((was) => (id === was ? null : id)),
      });
      return () => {
        scene.current.dispose();
        scene.current = null;
      };
    } catch (error) {
      setInteractive(false);
      throw error;
    }
  }, interactive ? 'scene' : null);

  useEffect(() => {
    scene.current?.select(open);
    if (!open) return undefined;

    // On a phone the tooltip is under the stack and can start off the screen.
    const tip = document.getElementById(`tip-${open}`);
    if (getComputedStyle(tip).position === 'relative') tip.scrollIntoView({ block: 'nearest' });

    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (tip.contains(document.activeElement)) tip.previousElementSibling.focus();
      setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, live]);

  const close = (e) => {
    e.currentTarget.closest('li').querySelector('.layer-label').focus();
    setOpen(null);
  };

  const state = [interactive ? 'estate is-interactive' : 'estate', live && 'is-live'].filter(Boolean).join(' ');

  return (
    <section className={state} id="stack" aria-labelledby="stack-title" ref={estate}>
      {interactive && <canvas className="estate-canvas" ref={canvas} aria-hidden="true" />}
      <div className="estate-intro" ref={intro}>
        <h2 id="stack-title">What I look after</h2>
        {interactive && <p>Pick a layer to see what I do there.</p>}
      </div>
      <ul className="layers" ref={list}>
        {layers.map(({ id, name, title, body, tools }) => (
          <li key={id} data-layer={id}>
            {interactive && (
              <button
                className="layer-label"
                type="button"
                aria-expanded={open === id}
                aria-controls={`tip-${id}`}
                onClick={() => setOpen(open === id ? null : id)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && scene.current?.hover(id)}
                onPointerLeave={() => scene.current?.hover(null)}
              >
                <span className="layer-name">{name}</span>
              </button>
            )}
            <div className="tip" id={`tip-${id}`} hidden={interactive && open !== id}>
              <h3>{title}</h3>
              <p>{body}</p>
              <ul className="tools">
                {tools.map((tool) => <li key={tool}>{tool}</li>)}
              </ul>
              {interactive && (
                <button className="tip-close" type="button" onClick={close}>
                  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
                  <span className="sr-only">Close {name}</span>
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
