import { useEffect, useMemo, useRef, useState } from 'react';
import { describeVisitor, evaluate, questions, toGraph } from '../lib/policy';

const START = { who: 'guest', device: 'unknown', place: 'home', risk: 'low', app: 'files' };
const STATE_TEXT = {
  clear: 'no policy triggered', ask: 'adds a requirement', block: 'blocks access', unused: 'not used for agents',
};

export default function Lab() {
  const [signin, setSignin] = useState(START);
  const [visitor, setVisitor] = useState(null);
  const [isVisitor, setIsVisitor] = useState(true);
  const [run, setRun] = useState(0);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);

  useEffect(() => {
    const seen = describeVisitor(navigator, Intl.DateTimeFormat().resolvedOptions().timeZone);
    setVisitor(seen);
    setSignin(seen.signin);
    return () => clearTimeout(copyTimer.current);
  }, []);

  const result = useMemo(() => evaluate(signin), [signin]);
  const json = result.deciding && JSON.stringify(toGraph(result.deciding), null, 2);

  function choose(id, value) {
    setSignin((s) => ({ ...s, [id]: value }));
    setIsVisitor(false);
    setCopied(false);
    setRun((n) => n + 1);
  }

  function reset() {
    setSignin(visitor.signin);
    setIsVisitor(true);
    setCopied(false);
    setRun((n) => n + 1);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="lab" id="lab" aria-labelledby="lab-title">
      <div className="wrap">
        <div className="lab-intro">
          <h2 id="lab-title">Try getting past the front door</h2>
          <p>
            This is how I think about Conditional Access. Change anything about the sign-in: every
            policy gets checked, requirements add up, and one block beats everything.
          </p>
        </div>

        <div className="lab-board">
          <div className="lab-questions">
            {questions.map((q) => {
              const state = result.signals[q.id];
              return (
                <fieldset key={q.id} className={`question is-${state}`} disabled={state === 'unused'}>
                  <legend>
                    {q.label}
                    <span className="sr-only"> ({STATE_TEXT[state]})</span>
                  </legend>
                  <div className="options">
                    {q.options.map((o) => (
                      <label key={o.id}>
                        <input
                          type="radio"
                          name={q.id}
                          value={o.id}
                          checked={signin[q.id] === o.id}
                          onChange={() => choose(q.id, o.id)}
                        />
                        <span>{o.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              );
            })}
          </div>

          <Wires signals={result.signals} outcome={result.outcome} run={run} />

          <div className={`verdict is-${result.outcome}`}>
            <div aria-live="polite">
              <p className="verdict-title">{result.title}</p>
              {result.note && <p className="verdict-note">{result.note}</p>}
              <ul className="reasons">
                {result.reasons.map((p) => (
                  <li key={p.id}>
                    <strong>{p.asks || p.name}</strong>
                    <span>{p.says}</span>
                  </li>
                ))}
              </ul>
            </div>
            {visitor && (
              <p className="visitor">
                {isVisitor
                  ? `This is you: ${visitor.text}. A web page can’t tell whether your device is managed, so you’re treated as if it isn’t. Nothing you see here leaves your browser.`
                  : <button type="button" className="text-button" onClick={reset}>Go back to my own sign-in</button>}
              </p>
            )}
          </div>
        </div>

        {json && (
          <details className="graph">
            <summary>See “{result.deciding.name}” as a Microsoft Graph request body</summary>
            <div className="graph-body">
              <button type="button" className="button button-small" onClick={copy}>
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
              <pre tabIndex="0"><code>{json}</code></pre>
              <p>
                Post it to <code>{result.deciding.beta ? '/beta' : '/v1.0'}/identity/conditionalAccess/policies</code>.
                It starts in report-only mode, because nobody should learn about a new policy by getting locked out.
              </p>
            </div>
          </details>
        )}
        <p className="lab-note">
          A simplified model I made for this site. It isn’t any employer’s configuration.
        </p>
      </div>
    </section>
  );
}

// One line per question, meeting at a single decision.
function Wires({ signals, outcome, run }) {
  return (
    <svg className={`wires is-${outcome}`} viewBox="0 0 200 500" preserveAspectRatio="none" aria-hidden="true">
      {questions.map((q, i) => {
        const y = 50 + i * 100;
        const d = `M0 ${y} C 90 ${y}, 90 250, 200 250`;
        const state = signals[q.id];
        return (
          <g key={q.id} className={`wire is-${state}`}>
            <path d={d} vectorEffect="non-scaling-stroke" />
            {run > 0 && state !== 'unused' && (
              <path key={run} className="pulse" d={d} pathLength="100" vectorEffect="non-scaling-stroke" />
            )}
          </g>
        );
      })}
    </svg>
  );
}
