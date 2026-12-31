import Dock from './components/Dock';
import Experience from './components/Experience';
import Hero from './components/Hero';
import Lab from './components/Lab';
import Stack from './components/Stack';
import { certs, education, profile, work } from './data';

export default function App() {
  return (
    <>
      <a className="skip" href="#experience">Skip to experience</a>
      <main>
        {/* The hero stays put while the stack slides over it. */}
        <div className="stage">
          <Hero />
          <Stack />
        </div>
        <Lab />
        <Experience />

        <section className="work" id="work" aria-labelledby="work-title">
          <div className="wrap">
            <h2 id="work-title">Things I’ve built and shipped</h2>
            <p className="section-note">From my two years at Dober.</p>
            <div className="work-list">
              {work.map((item) => (
                <article key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  <p className="work-tools">{item.tools}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="certs" aria-labelledby="certs-title">
          <div className="wrap">
            <h2 id="certs-title">Microsoft certified, three times over</h2>
            <ul className="cert-list">
              {certs.map((cert) => (
                <li key={cert.code}>
                  <img className="cert-badge" src={cert.badge} width="300" height="300" alt="" loading="lazy" />
                  <span className="cert-code">{cert.code}</span>
                  <span className="cert-name">{cert.name}</span>
                  {cert.href && <a href={cert.href}>Verify on Microsoft Learn<span className="sr-only">: {cert.code}</span></a>}
                </li>
              ))}
            </ul>
            <p className="degree">{education.degree} from {education.school}.</p>
          </div>
        </section>
      </main>

      <footer className="contact" id="contact">
        <div className="wrap">
          <h2>Let’s talk cloud</h2>
          <p>
            Modern workplace, identity, Azure, or what to do about all these AI agents. I’m always up
            for comparing notes.
          </p>
          <p className="contact-links">
            <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href={profile.linkedin}>LinkedIn</a>
            <a href={profile.github}>GitHub</a>
            <a href={profile.resume}>Résumé</a>
          </p>
        </div>
      </footer>
      <Dock />
    </>
  );
}
