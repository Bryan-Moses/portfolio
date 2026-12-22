import { useRef } from 'react';
import { profile } from '../data';
import { useMode, useScene } from '../lib/use-scene';
import portrait from '../assets/bryan.webp';

export default function Hero() {
  const hero = useRef(null);
  const picture = useRef(null);
  const name = useRef(null);
  const face = useRef(null);
  const [mode, setMode] = useMode();

  const live = useScene(async (reducedMotion) => {
    if (mode === 'clip') {
      try {
        const { createLoop } = await import('../lib/loop');
        return await createLoop({ video: picture.current, root: hero.current, reducedMotion });
      } catch (error) {
        setMode('scene');
        throw error;
      }
    }
    const { createBloom } = await import('../lib/bloom');
    return createBloom({
      canvas: picture.current, root: hero.current, nameEl: name.current, portraitEl: face.current, reducedMotion,
    });
  }, mode);

  const [first, last] = profile.name.split(' ');

  return (
    <header className={live ? 'hero is-live' : 'hero'} id="top" ref={hero}>
      {mode === 'clip'
        ? <video className="hero-canvas" ref={picture} muted loop playsInline disablePictureInPicture tabIndex={-1} aria-hidden="true" />
        : <canvas className="hero-canvas" ref={picture} aria-hidden="true" />}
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
