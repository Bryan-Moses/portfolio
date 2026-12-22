import { roles } from '../data';
import { formatRange, toMonths } from '../lib/dates';

// Fixed so the server and browser render the same chart. "Now" is drawn as open-ended.
const CHART_END = [2027, 1];

export default function Experience() {
  const steps = [...roles].reverse();
  const from = toMonths(steps[0].start);
  const span = toMonths(CHART_END) - from;

  return (
    <section className="experience" id="experience" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title">From the Geek Squad counter to cloud identity in four years</h2>

        <ol className="stairs">
          {steps.map((role, i) => {
            const end = role.end || CHART_END;
            return (
              <li
                key={role.id}
                className={role.end ? undefined : 'is-current'}
                style={{
                  '--x': (toMonths(role.start) - from) / span,
                  '--w': (toMonths(end) - toMonths(role.start)) / span,
                  '--h': (i + 1) / steps.length,
                }}
              >
                <a href={`#${role.id}`}>
                  <span className="stair-title">{role.title}</span>
                  <span className="stair-company">{role.company}</span>
                </a>
              </li>
            );
          })}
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
