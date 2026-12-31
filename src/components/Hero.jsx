import { useRef } from 'react';
import { profile } from '../data';
import { useScene } from '../lib/use-scene';
import portrait from '../assets/bryan.webp';

export default function Hero() {
  const hero = useRef(null);
  const canvas = useRef(null);
  const name = useRef(null);
  const face = useRef(null);

  const live = useScene(async (reducedMotion) => {
    const { createBloom } = await import('../lib/bloom');
    return createBloom({
      canvas: canvas.current, root: hero.current, nameEl: name.current, portraitEl: face.current, reducedMotion,
    });
  });

  const [first, last] = profile.name.split(' ');

  return (
    <header className={live ? 'hero is-live' : 'hero'} id="top" ref={hero}>
      <canvas className="hero-canvas" ref={canvas} aria-hidden="true" />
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
  );
}
