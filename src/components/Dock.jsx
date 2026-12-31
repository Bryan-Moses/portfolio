import { useEffect, useState } from 'react';
import { navItems } from '../data';

export default function Dock() {
  const [active, setActive] = useState('top');

  useEffect(() => {
    const sections = ['top', ...navItems.map((n) => n.id)].map((id) => document.getElementById(id)).filter(Boolean);
    // The hero stays put under the stack, so more than one can be in view. The later one is on top.
    const inView = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) inView[e.isIntersecting ? 'add' : 'delete'](e.target);
        const top = sections.findLast((s) => inView.has(s));
        if (top) setActive(top.id);
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className={active === 'top' ? 'dock is-resting' : 'dock'} aria-label="Sections">
      {navItems.map((item) => (
        <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? 'true' : undefined}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
