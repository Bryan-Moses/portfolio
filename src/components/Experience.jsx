import { useEffect, useState } from 'react';
import { profile, roles } from '../data';
import { chartEnd, formatRange, toMonths } from '../lib/dates';

// The prerendered page and the first browser render have to match, so both start here. The chart then
// runs on to the visitor's current month.
const FIRST_END = toMonths([2027, 1]);

export default function Experience() {
  const [end, setEnd] = useState(FIRST_END);
  useEffect(() => setEnd(chartEnd(FIRST_END, new Date())), []);

  const steps = [...roles].reverse();
  const from = toMonths(steps[0].start);
  const span = end - from;

  // Titles hang to the left of where their step ends, and the early steps get narrower as the current job
  // goes on. This moves the chart's start in by just enough to keep the longest one on the page. A letter
  // is about 0.54em wide.
  const inset = steps.filter((role) => role.end).map((role) => {
    const right = (toMonths(role.end) - from) / span;
    return `(${(role.title.length * 0.54 + 0.3).toFixed(2)}em - ${right * 100}%) / ${1 - right}`;
  });

  return (
    <section className="experience" id="experience" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title">From the Geek Squad counter to cloud identity in four years</h2>
        <p className="section-note"><a href={profile.resume}>Download my résumé (PDF)</a></p>

        <ol className="stairs" style={{ '--inset': `max(0px, ${inset.join(', ')})` }}>
          {steps.map((role, i) => (
            <li
              key={role.id}
              className={role.end ? undefined : 'is-current'}
              style={{
                '--x': (toMonths(role.start) - from) / span,
                '--w': ((role.end ? toMonths(role.end) : end) - toMonths(role.start)) / span,
                '--h': (i + 1) / steps.length,
              }}
            >
              <a href={`#${role.id}`}>
                <span className="stair-title">{role.title}</span>
                <span className="stair-company">{role.company}</span>
              </a>
            </li>
          ))}
        </ol>

        <div className="roles">
          {roles.map((role) => (
            <article className="role" id={role.id} key={role.id}>
              <div className="role-head">
                <h3>{role.title}</h3>
                <p>{role.company}, {role.place}</p>
                <p>{formatRange(role)}</p>
              </div>
              <div className="role-body">
                <p>{role.summary}</p>
                {role.points.length > 0 && (
                  <ul>{role.points.map((point) => <li key={point}>{point}</li>)}</ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
