import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-scroll';
import { FaGithub, FaLinkedin, FaEnvelope, FaBars, FaTimes, FaArrowRight } from 'react-icons/fa';
import Terminal from './Terminal';
import headshot from './headshot.jpeg';
import {
  navSections,
  skills,
  experience,
  projects,
  certifications,
  socials,
} from './data';
import './App.css';

// Adds .revealed when the element scrolls into view; CSS handles the transition.
function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window)) {
      if (node) node.classList.add('revealed');
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

function SectionHeading({ index, title }) {
  return (
    <div className="section-heading">
      <span className="section-index">{`// ${index}`}</span>
      <h2 className="section-title">{title}</h2>
      <span className="section-rule" />
    </div>
  );
}

function App() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="App">
      <div className="bg-grid" aria-hidden="true" />

      {/* Navigation */}
      <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <Link to="hero" smooth duration={500} className="nav-brand">
          bryan.moses<span className="brand-cursor">_</span>
        </Link>
        <button
          className="nav-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
        <div className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
          {navSections.map((section, i) => (
            <Link
              key={section.id}
              to={section.id}
              smooth
              duration={500}
              offset={-80}
              onClick={() => setMenuOpen(false)}
            >
              <span className="nav-num">0{i + 1}.</span>
              {section.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Hero */}
      <header id="hero" className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <p className="hero-kicker">$ whoami</p>
            <h1 className="hero-title">
              Bryan <span className="accent">Moses</span>
            </h1>
            <p className="hero-subtitle">Endpoint Engineer · Identity &amp; Security</p>
            <p className="hero-tagline">
              I build secure, scalable device management for Windows, macOS, and iOS fleets -
              Microsoft Intune, Entra ID, and Zero Trust from provisioning to retirement.
            </p>
            <div className="hero-actions">
              <Link to="projects" smooth duration={500} offset={-80} className="btn btn-primary">
                View Projects <FaArrowRight />
              </Link>
              <a
                href={socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
              >
                <FaLinkedin /> LinkedIn
              </a>
            </div>
          </div>
          <Terminal />
        </div>
      </header>

      {/* About */}
      <section id="about" className="section">
        <Reveal>
          <SectionHeading index="01" title="About" />
          <div className="about-grid">
            <div className="about-text">
              <p>
                Endpoint and identity management professional with hands-on expertise in Microsoft
                Intune, Entra ID, Microsoft Defender for Endpoint, and Zero Trust architecture
                across multi-site enterprise environments.
              </p>
              <p>
                I specialize in designing device lifecycle management strategies, Conditional
                Access policies, Autopilot provisioning, and cross-platform endpoint security for
                Windows, macOS, and iOS fleets.
              </p>
              <ul className="about-facts">
                <li>
                  <span className="fact-key">location</span>Chicagoland, IL
                </li>
                <li>
                  <span className="fact-key">current</span>IT Engineer @ Dober
                </li>
                <li>
                  <span className="fact-key">certified</span>MD-102 Endpoint Administrator
                </li>
              </ul>
            </div>
            <div className="about-photo">
              <div className="photo-frame">
                <img src={headshot} alt="Bryan Moses" />
              </div>
              <span className="photo-badge">● managed device</span>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Skills */}
      <section id="skills" className="section">
        <Reveal>
          <SectionHeading index="02" title="Skills" />
          <div className="skills-grid">
            {skills.map((skill) => (
              <div key={skill.name} className="skill-card">
                <span className="skill-icon">{skill.icon}</span>
                <span className="skill-name">{skill.name}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Experience */}
      <section id="experience" className="section">
        <Reveal>
          <SectionHeading index="03" title="Experience" />
          <div className="timeline">
            {experience.map((job) => (
              <div key={job.company} className="timeline-entry">
                <div className="timeline-marker" />
                <div className="timeline-card">
                  <span className="timeline-period">{job.period}</span>
                  <h3>{job.role}</h3>
                  <p className="timeline-company">
                    {job.company} · {job.location}
                  </p>
                  <ul className="timeline-highlights">
                    {job.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Projects */}
      <section id="projects" className="section">
        <Reveal>
          <SectionHeading index="04" title="Projects" />
          <div className="projects-grid">
            {projects.map((project) => (
              <article key={project.title} className="project-card">
                <div className="project-top">
                  <span className="status-chip">● {project.status}</span>
                </div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="project-tags">
                  {project.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Certifications */}
      <section id="certifications" className="section">
        <Reveal>
          <SectionHeading index="05" title="Certs & Education" />
          <div className="certs-grid">
            {certifications.map((cert) => {
              const body = (
                <>
                  <span className={`cert-icon cert-${cert.status.replace(' ', '-')}`}>
                    {cert.icon}
                  </span>
                  <div className="cert-info">
                    <h3>{cert.code}</h3>
                    <p>{cert.name}</p>
                    <span className="cert-meta">{cert.issuer}</span>
                  </div>
                  <span className={`cert-status status-${cert.status.replace(' ', '-')}`}>
                    {cert.status}
                  </span>
                </>
              );
              return cert.link ? (
                <a
                  key={cert.code}
                  href={cert.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cert-card cert-link"
                >
                  {body}
                </a>
              ) : (
                <div key={cert.code} className="cert-card">
                  {body}
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* Contact */}
      <section id="contact" className="section section-contact">
        <Reveal>
          <SectionHeading index="06" title="Contact" />
          <p className="contact-prompt">
            <span className="terminal-prompt">PS C:\Endpoint&gt;</span> Connect-BryanMoses
          </p>
          <p className="contact-text">
            Interested in working together, or want to talk endpoint management and identity
            security? Reach out.
          </p>
          <div className="social-links">
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
            >
              <FaGithub /> GitHub
            </a>
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
            >
              <FaLinkedin /> LinkedIn
            </a>
            <a href={socials.email} className="social-link">
              <FaEnvelope /> Email
            </a>
          </div>
        </Reveal>
      </section>

      <footer className="footer">
        <p>
          © {new Date().getFullYear()} Bryan Moses
          <span className="footer-sep">·</span>
          <span className="footer-mono">exit 0</span>
        </p>
      </footer>
    </div>
  );
}

export default App;
