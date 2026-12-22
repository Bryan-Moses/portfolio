import { useEffect, useState } from 'react';
import { navItems } from '../data';

export default function Dock() {
  const [active, setActive] = useState('top');

  useEffect(() => {
    const sections = ['top', ...navItems.map((n) => n.id)].map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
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
